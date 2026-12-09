"""
Quotum — E2E Selenium Tests
============================
Тест-план (тесты запускаются последовательно в одном браузере):

  TC-01  Регистрация нового пользователя
  TC-02  Регистрация с занятым e-mail → ошибка
  TC-03  Вход с верными данными
  TC-04  Вход с неверным паролем → ошибка
  TC-05  Добавление цитаты (текст + автор + тег + настроение)
  TC-06  Навигация по колоде (Далее / Назад)
  TC-07  Поиск в коллекции
  TC-08  Редактирование цитаты
  TC-09  Удаление цитаты
  TC-10  Публичная цитата отображается в «Открыть»
  TC-11  Профиль: имя пользователя и статистика
  TC-12  Выход из аккаунта
  TC-13  Защита маршрутов без авторизации

Запуск (видимый браузер, для записи видео):
  cd D:\\Quotum
  pytest tests/test_quotum.py -v -s

Headless-режим (CI):
  set HEADLESS=1 && pytest tests/test_quotum.py -v
"""

import os
import time
import uuid

import pytest
from selenium import webdriver
from selenium.common.exceptions import NoAlertPresentException, TimeoutException
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait
from webdriver_manager.chrome import ChromeDriverManager

# ── Настройки ─────────────────────────────────────────────────────────────────

BASE_URL = os.environ.get("BASE_URL", "http://localhost:5173")
TIMEOUT  = int(os.environ.get("TIMEOUT", "15"))
# По умолчанию браузер ВИДИМЫЙ (для записи видео).
# Чтобы запустить без окна: set HEADLESS=1
HEADLESS = os.environ.get("HEADLESS", "0") in ("1", "true", "True")

# Уникальные данные для каждого запуска тестов (чтобы не конфликтовать с БД)
_uid = uuid.uuid4().hex[:8]
TEST = {
    "email":        f"qt_{_uid}@test.local",
    "username":     f"qt_{_uid}",
    "password":     "TestPass123",
    "quote_text":   "Единственный способ делать великую работу — любить то, что ты делаешь.",
    "quote_author": "Стив Джобс",
    "quote_source": "Стэнфордская речь, 2005",
    "quote_tag":    "мотивация",
    "quote2_text":  "Жизнь — это то, что случается, пока вы строите другие планы.",
    "delete_text":  f"Цитата для удаления {_uid}",
    "public_text":  "Будьте собой. Все остальные роли уже заняты.",
    "new_source":   "Обновлённый источник",
}

# ── JavaScript: заполнение React-контролируемых полей ────────────────────────
# Selenium's send_keys не вызывает React onChange у controlled-компонентов.
# Используем нативный сеттер + dispatchEvent, чтобы React увидел изменение.

_JS_INPUT = """
(function(el, val) {
    Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype, 'value'
    ).set.call(el, val);
    el.dispatchEvent(new Event('input',  {bubbles: true}));
    el.dispatchEvent(new Event('change', {bubbles: true}));
})(arguments[0], arguments[1]);
"""

_JS_TEXTAREA = """
(function(el, val) {
    Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype, 'value'
    ).set.call(el, val);
    el.dispatchEvent(new Event('input',  {bubbles: true}));
    el.dispatchEvent(new Event('change', {bubbles: true}));
})(arguments[0], arguments[1]);
"""

# ── Page-helper ───────────────────────────────────────────────────────────────

class Page:
    """Тонкая обёртка над WebDriver с удобными методами для тестов Quotum."""

    def __init__(self, driver: webdriver.Chrome):
        self.d = driver
        self.w = WebDriverWait(driver, TIMEOUT)

    # Навигация ─────────────────────────────────────────────────────────────────

    def open(self, path: str = "") -> None:
        self.d.get(f"{BASE_URL}{path}")

    def wait_url(self, fragment: str) -> None:
        self.w.until(EC.url_contains(fragment))

    # Ожидание текста ───────────────────────────────────────────────────────────

    def wait_text(self, text: str, timeout: int = None) -> None:
        WebDriverWait(self.d, timeout or TIMEOUT).until(
            lambda d: text in d.find_element(By.TAG_NAME, "body").text
        )

    def has_text(self, text: str, timeout: int = 4) -> bool:
        try:
            self.wait_text(text, timeout)
            return True
        except TimeoutException:
            return False

    # Поиск элементов ───────────────────────────────────────────────────────────

    def el(self, by, val):
        """Ждёт появления элемента в DOM."""
        return self.w.until(EC.presence_of_element_located((by, val)))

    def visible(self, by, val):
        """Ждёт, пока элемент станет видимым."""
        return self.w.until(EC.visibility_of_element_located((by, val)))

    # Заполнение полей (React-controlled) ───────────────────────────────────────

    def fill(self, placeholder: str, value: str) -> None:
        """Заполняет input или textarea через JS (совместимо с React)."""
        el = self.w.until(EC.presence_of_element_located((
            By.CSS_SELECTOR,
            f"input[placeholder='{placeholder}'],"
            f"textarea[placeholder='{placeholder}']",
        )))
        js = _JS_TEXTAREA if el.tag_name.lower() == "textarea" else _JS_INPUT
        self.d.execute_script(js, el, value)

    # Клики ─────────────────────────────────────────────────────────────────────

    def click(self, text: str) -> None:
        """Кликает по кнопке/ссылке с указанным текстом (обычный клик)."""
        el = self.w.until(EC.element_to_be_clickable((
            By.XPATH,
            f"//*[self::button or self::a]"
            f"[normalize-space()='{text}' or contains(normalize-space(),'{text}')]",
        )))
        self.d.execute_script(
            "arguments[0].scrollIntoView({block:'nearest',behavior:'instant'});", el
        )
        el.click()

    def js_click(self, text: str) -> None:
        """JS-клик — надёжен для элементов внутри framer-motion порталов."""
        el = self.w.until(EC.presence_of_element_located((
            By.XPATH,
            f"//*[self::button or self::a]"
            f"[normalize-space()='{text}' or contains(normalize-space(),'{text}')]",
        )))
        self.d.execute_script(
            "arguments[0].scrollIntoView({block:'nearest',behavior:'instant'});", el
        )
        time.sleep(0.05)
        self.d.execute_script("arguments[0].click();", el)

    def submit_form(self) -> None:
        """
        Нажимает кнопку type=submit внутри формы с textarea цитаты.
        Использует form-scoped XPath, чтобы не перепутать с кнопкой EmptyState.
        """
        btn = self.w.until(EC.presence_of_element_located((
            By.XPATH,
            "//form[.//textarea[@placeholder='Введите текст цитаты...']]"
            "//button[@type='submit']",
        )))
        self.d.execute_script(
            "arguments[0].scrollIntoView({block:'nearest',behavior:'instant'});", btn
        )
        time.sleep(0.15)
        self.d.execute_script("arguments[0].click();", btn)

    def accept_alert(self, timeout: float = 5.0) -> None:
        try:
            WebDriverWait(self.d, timeout).until(EC.alert_is_present())
            self.d.switch_to.alert.accept()
        except (TimeoutException, NoAlertPresentException):
            pass

# ── Fixtures ──────────────────────────────────────────────────────────────────

@pytest.fixture(scope="session")
def driver():
    """Один экземпляр Chrome на весь прогон тестов."""
    opts = Options()
    if HEADLESS:
        opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--window-size=1280,900")
    opts.add_argument("--lang=ru-RU")
    opts.add_experimental_option("excludeSwitches", ["enable-automation"])
    opts.add_experimental_option("useAutomationExtension", False)
    opts.add_experimental_option("prefs", {
        "credentials_enable_service": False,
        "profile.password_manager_enabled": False,
    })
    drv = webdriver.Chrome(
        service=Service(ChromeDriverManager().install()),
        options=opts,
    )
    yield drv
    drv.quit()


@pytest.fixture(scope="session")
def p(driver):
    return Page(driver)

# ── Вспомогательные функции ───────────────────────────────────────────────────

def do_login(p: Page, email: str, password: str) -> None:
    p.open("/login")
    p.el(By.XPATH, "//h2[text()='Войти']")
    p.fill("you@example.com", email)
    p.fill("••••••••", password)
    p.click("Войти")
    p.w.until(lambda d: "/login" not in d.current_url)
    p.wait_text("колод")


def do_logout(p: Page) -> None:
    p.click("Выйти")
    p.wait_url("/login")


def open_add_modal(p: Page) -> None:
    """Открывает страницу «Моя колода» и нажимает кнопку «Добавить» в шапке."""
    p.open("/")
    p.el(By.XPATH, "//h1[contains(text(),'колод')]")
    time.sleep(0.4)   # ждём React Query

    # Кнопка «Добавить» в шапке (НЕ кнопка EmptyState «Добавить цитату»)
    header_add = p.w.until(EC.element_to_be_clickable((
        By.XPATH,
        "//div[contains(@class,'justify-between')]"
        "//button[contains(normalize-space(),'Добавить')]",
    )))
    p.d.execute_script("arguments[0].click();", header_add)

    p.el(By.XPATH, "//h2[text()='Новая цитата']")
    time.sleep(0.25)  # анимация открытия модального окна


def fill_quote_form(
    p: Page,
    text: str,
    author: str = "",
    source: str = "",
    mood_label: str = "",
    tags: list = None,
    is_public: bool = False,
) -> None:
    """Заполняет открытую форму цитаты."""
    # Текст цитаты (textarea)
    p.fill("Введите текст цитаты...", text)
    time.sleep(0.2)

    if author:
        p.fill("Лев Толстой", author)
        time.sleep(0.1)

    if source:
        p.fill("Война и мир", source)
        time.sleep(0.1)

    if mood_label:
        mood_btn = p.d.find_element(
            By.XPATH,
            f"//form//button[contains(normalize-space(),'{mood_label}')]",
        )
        p.d.execute_script("arguments[0].click();", mood_btn)
        time.sleep(0.15)

    if tags:
        for tag in tags:
            tag_inp = p.el(By.CSS_SELECTOR, "input[placeholder='Добавить тег (Enter)']")
            p.d.execute_script(_JS_INPUT, tag_inp, tag)
            time.sleep(0.35)  # ждём React: disabled → enabled на кнопке «Добавить»
            # Кликаем кнопку «Добавить» (type="button" — не отправляет форму)
            add_tag_btn = p.d.find_element(
                By.XPATH,
                "//input[@placeholder='Добавить тег (Enter)']"
                "/following-sibling::button[normalize-space()='Добавить']",
            )
            p.d.execute_script("arguments[0].click();", add_tag_btn)
            time.sleep(0.25)

    if is_public:
        toggle = p.w.until(EC.presence_of_element_located((
            By.XPATH,
            "//p[text()='Публичная цитата']"
            "/ancestor::label"
            "//div[contains(@class,'rounded-full') and contains(@class,'transition-colors')]",
        )))
        p.d.execute_script("arguments[0].scrollIntoView({block:'nearest',behavior:'instant'});", toggle)
        time.sleep(0.1)
        p.d.execute_script("arguments[0].click();", toggle)
        time.sleep(0.3)


def add_quote(
    p: Page,
    text: str,
    author: str = "",
    source: str = "",
    mood_label: str = "",
    tags: list = None,
    is_public: bool = False,
) -> None:
    """Полный цикл: открыть модал → заполнить → отправить → дождаться закрытия."""
    open_add_modal(p)
    fill_quote_form(p, text, author, source, mood_label, tags, is_public)
    time.sleep(0.2)

    p.submit_form()

    # Ждём закрытия модала «Новая цитата»
    p.w.until(EC.invisibility_of_element_located(
        (By.XPATH, "//h2[text()='Новая цитата']")
    ))
    time.sleep(0.4)  # анимация закрытия

# ── Тест-класс ────────────────────────────────────────────────────────────────

class TestQuotum:
    """
    E2E-тесты Quotum. Выполняются последовательно TC-01 → TC-13
    в одном сеансе браузера.
    """

    # ── TC-01 ──────────────────────────────────────────────────────────────────
    def test_01_register_success(self, p: Page):
        """Новый пользователь регистрируется и попадает на главную страницу."""
        p.open("/register")
        p.el(By.XPATH, "//h2[text()='Регистрация']")
        time.sleep(0.3)

        p.fill("you@example.com", TEST["email"])
        p.fill("username",        TEST["username"])
        p.fill("••••••••",        TEST["password"])
        time.sleep(0.2)

        p.click("Создать аккаунт")

        p.w.until(lambda d: "/register" not in d.current_url and "/login" not in d.current_url)
        p.wait_text("колод")
        time.sleep(0.5)

        assert p.has_text("колод"),                   "Должна открыться «Моя колода»"
        assert p.has_text(f"@{TEST['username']}"),    "Username должен отображаться в боковой панели"

    # ── TC-02 ──────────────────────────────────────────────────────────────────
    def test_02_register_duplicate_email(self, p: Page):
        """Регистрация с занятым e-mail показывает ошибку."""
        do_logout(p)
        time.sleep(0.3)

        p.open("/register")
        p.el(By.XPATH, "//h2[text()='Регистрация']")

        p.fill("you@example.com", TEST["email"])          # тот же e-mail
        p.fill("username",        f"other_{_uid}")
        p.fill("••••••••",        TEST["password"])
        time.sleep(0.2)

        p.click("Создать аккаунт")
        time.sleep(0.5)

        assert p.has_text("Регистрация", timeout=6), "Должны остаться на странице регистрации"
        err = p.el(By.CSS_SELECTOR, ".bg-red-50")
        assert err.text.strip(), "Должно появиться сообщение об ошибке"

    # ── TC-03 ──────────────────────────────────────────────────────────────────
    def test_03_login_success(self, p: Page):
        """Пользователь входит с верными данными."""
        p.open("/login")
        p.el(By.XPATH, "//h2[text()='Войти']")
        time.sleep(0.3)

        p.fill("you@example.com", TEST["email"])
        p.fill("••••••••",        TEST["password"])
        time.sleep(0.2)

        p.click("Войти")
        p.w.until(lambda d: "/login" not in d.current_url)
        p.wait_text("колод")
        time.sleep(0.5)

        assert p.has_text("колод"),                "Должна открыться «Моя колода»"
        assert p.has_text(f"@{TEST['username']}"), "Username должен отображаться"

    # ── TC-04 ──────────────────────────────────────────────────────────────────
    def test_04_login_wrong_password(self, p: Page):
        """Вход с неверным паролем показывает ошибку."""
        do_logout(p)
        time.sleep(0.3)

        p.open("/login")
        p.el(By.XPATH, "//h2[text()='Войти']")

        p.fill("you@example.com", TEST["email"])
        p.fill("••••••••",        "WrongPassword999!")
        time.sleep(0.2)

        p.click("Войти")
        time.sleep(0.5)

        err = p.el(By.CSS_SELECTOR, ".bg-red-50")
        assert err.text.strip(), "Должно появиться сообщение об ошибке"

        # Восстанавливаем сессию для следующих тестов
        do_login(p, TEST["email"], TEST["password"])
        time.sleep(0.3)

    # ── TC-05 ──────────────────────────────────────────────────────────────────
    def test_05_add_quote(self, p: Page):
        """Пользователь добавляет цитату с автором, тегом и настроением."""
        add_quote(
            p,
            text=TEST["quote_text"],
            author=TEST["quote_author"],
            source=TEST["quote_source"],
            mood_label="вдохновляющее",
            tags=[TEST["quote_tag"]],
        )

        assert p.has_text(TEST["quote_text"][:30]), \
            "Добавленная цитата должна появиться в колоде"

    # ── TC-06 ──────────────────────────────────────────────────────────────────
    def test_06_deck_navigation(self, p: Page):
        """Кнопки «Далее» / «Назад» листают карточки в колоде."""
        # Добавляем вторую цитату, чтобы в колоде было минимум 2
        add_quote(p, text=TEST["quote2_text"])

        p.open("/")
        p.el(By.XPATH, "//h1[contains(text(),'колод')]")
        time.sleep(0.5)

        # normalize-space() concatenates all child text nodes: «1 / 2»
        counter = p.el(By.XPATH, "//span[contains(normalize-space(),' / ')]")
        before  = counter.text    # например «1 / 2»

        p.click("Далее")
        time.sleep(0.5)           # анимация карточки

        after = p.el(By.XPATH, "//span[contains(normalize-space(),' / ')]").text
        assert before != after, f"Счётчик должен измениться: {before} → {after}"

        p.click("Назад")
        time.sleep(0.5)

        back = p.el(By.XPATH, "//span[contains(normalize-space(),' / ')]").text
        assert back == before, "Кнопка «Назад» должна вернуть к предыдущей карточке"

    # ── TC-07 ──────────────────────────────────────────────────────────────────
    def test_07_collection_search(self, p: Page):
        """Поиск по тексту фильтрует цитаты в коллекции."""
        p.open("/collection")
        p.el(By.XPATH, "//h1[text()='Коллекция']")
        time.sleep(0.4)

        search = p.el(By.CSS_SELECTOR, "input[placeholder='Поиск по тексту...']")

        # Поиск по имени автора
        p.d.execute_script(_JS_INPUT, search, TEST["quote_author"])
        time.sleep(0.9)   # debounce

        assert p.has_text(TEST["quote_text"][:25]), \
            "Цитата должна отображаться при поиске по имени автора"

        # Несуществующий запрос
        p.d.execute_script(_JS_INPUT, search, "xyzNothingMatchesxyz")
        time.sleep(0.9)
        assert p.has_text("Ничего не найдено"), \
            "При отсутствии совпадений должно показываться «Ничего не найдено»"

        # Сбросить поиск
        p.d.execute_script(_JS_INPUT, search, "")
        time.sleep(0.4)

    # ── TC-08 ──────────────────────────────────────────────────────────────────
    def test_08_edit_quote(self, p: Page):
        """Пользователь редактирует цитату через модальное окно."""
        p.open("/collection")
        p.el(By.XPATH, "//h1[text()='Коллекция']")
        time.sleep(0.4)

        # Кликаем по карточке с основной цитатой, чтобы открыть просмотр
        fragment = TEST["quote_text"][:20]
        card = p.w.until(EC.element_to_be_clickable((
            By.XPATH,
            f"//p[contains(@class,'font-serif') and contains(text(),'{fragment}')]"
            f"/ancestor::div[contains(@class,'cursor-pointer')]",
        )))
        card.click()
        time.sleep(0.3)

        p.click("Редактировать")
        p.el(By.XPATH, "//h2[contains(text(),'Редактировать')]")
        time.sleep(0.3)

        p.fill("Война и мир", TEST["new_source"])
        time.sleep(0.2)

        # Кнопка «Сохранить изменения» тоже в форме-портале
        save_btn = p.w.until(EC.presence_of_element_located((
            By.XPATH,
            "//form[.//textarea[@placeholder='Введите текст цитаты...']]"
            "//button[@type='submit']",
        )))
        p.d.execute_script("arguments[0].scrollIntoView({block:'nearest'});", save_btn)
        time.sleep(0.1)
        p.d.execute_script("arguments[0].click();", save_btn)

        p.w.until(EC.invisibility_of_element_located(
            (By.XPATH, "//h2[contains(text(),'Редактировать')]")
        ))
        time.sleep(0.4)

        assert p.has_text(TEST["new_source"]), \
            "Обновлённый источник должен отображаться в коллекции"

    # ── TC-09 ──────────────────────────────────────────────────────────────────
    def test_09_delete_quote(self, p: Page):
        """Пользователь удаляет цитату; после подтверждения она исчезает."""
        add_quote(p, text=TEST["delete_text"])

        p.open("/collection")
        p.el(By.XPATH, "//h1[text()='Коллекция']")
        p.wait_text(TEST["delete_text"][:20])   # ждём загрузки коллекции (React Query)

        fragment = TEST["delete_text"][:20]
        card = p.w.until(EC.element_to_be_clickable((
            By.XPATH,
            f"//p[contains(@class,'font-serif') and contains(text(),'{fragment}')]"
            f"/ancestor::div[contains(@class,'cursor-pointer')]",
        )))
        p.d.execute_script("arguments[0].click();", card)
        time.sleep(0.4)

        # JS-клик надёжнее в framer-motion порталах
        p.js_click("Удалить")
        p.accept_alert()

        # Ждём пока React Query обновит список (мутация + рефетч)
        p.w.until(
            lambda d: fragment not in d.find_element(By.TAG_NAME, "body").text,
            "Удалённая цитата не должна отображаться после рефетча",
        )

    # ── TC-10 ──────────────────────────────────────────────────────────────────
    def test_10_public_quote_in_discover(self, p: Page):
        """Публичная цитата появляется в разделе «Открыть»."""
        add_quote(p, text=TEST["public_text"], is_public=True)

        p.open("/discover")
        p.el(By.XPATH, "//h1[text()='Открыть']")
        time.sleep(0.5)

        assert p.has_text(TEST["public_text"][:30]), \
            "Публичная цитата должна появиться в разделе «Открыть»"

    # ── TC-11 ──────────────────────────────────────────────────────────────────
    def test_11_profile_page(self, p: Page):
        """Страница профиля отображает username и статистику."""
        p.open("/profile")
        p.el(By.XPATH, "//h1[text()='Профиль']")
        time.sleep(0.4)

        assert p.has_text(f"@{TEST['username']}"), \
            "Username (с @) должен отображаться на странице профиля"
        assert p.has_text("Своих цитат"), "Блок «Своих цитат» должен присутствовать"
        assert p.has_text("Сохранено"),   "Блок «Сохранено» должен присутствовать"

    # ── TC-12 ──────────────────────────────────────────────────────────────────
    def test_12_logout(self, p: Page):
        """Кнопка «Выйти» завершает сессию и перенаправляет на /login."""
        do_logout(p)
        time.sleep(0.3)

        assert "/login" in p.d.current_url,     "URL должен содержать /login"
        assert p.has_text("Войти"),             "Должна открыться страница входа"
        assert not p.has_text(f"@{TEST['username']}", timeout=1), \
            "Username не должен отображаться после выхода"

    # ── TC-13 ──────────────────────────────────────────────────────────────────
    def test_13_protected_routes(self, p: Page):
        """Без авторизации все защищённые маршруты перенаправляют на /login."""
        for path in ["/", "/collection", "/discover", "/profile"]:
            p.open(path)
            time.sleep(0.5)
            assert "/login" in p.d.current_url, \
                f"Маршрут {path} должен перенаправлять на /login без авторизации"
