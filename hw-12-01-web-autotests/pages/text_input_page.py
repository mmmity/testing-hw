from playwright.sync_api import Page

from pages.config import BASE_URL


class TextInputPage:
    def __init__(self, page: Page):
        self.page = page
        self.name_input = page.get_by_label("Set New Button Name")
        self.button = page.locator("#updatingButton")

    def open(self) -> None:
        self.page.goto(f"{BASE_URL}/textinput")

    def rename_button(self, name: str) -> None:
        self.name_input.fill(name)
        self.button.click()
