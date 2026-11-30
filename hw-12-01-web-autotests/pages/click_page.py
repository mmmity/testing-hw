from playwright.sync_api import Page

from pages.config import BASE_URL


class ClickPage:
    def __init__(self, page: Page):
        self.page = page
        self.button = page.get_by_role("button", name="Button That Ignores DOM Click Event", exact=True)

    def open(self) -> None:
        self.page.goto(f"{BASE_URL}/click")

    def click_button(self) -> None:
        self.button.click()
