from typing import Optional

from playwright.sync_api import Dialog, Page

from pages.config import BASE_URL


class AlertsPage:
    def __init__(self, page: Page):
        self.page = page

    def open(self) -> None:
        self.page.goto(f"{BASE_URL}/alerts")

    def accept_dialogs(self, button_name: str, prompt_value: Optional[str] = None) -> list[tuple[str, str]]:
        messages = []

        def accept(dialog: Dialog) -> None:
            messages.append((dialog.type, dialog.message))
            dialog.accept(prompt_value if dialog.type == "prompt" else None)

        self.page.on("dialog", accept)
        try:
            with self.page.expect_event("dialog", predicate=lambda dialog: dialog.type == "alert"):
                self.page.get_by_role("button", name=button_name, exact=True).click()
        finally:
            self.page.remove_listener("dialog", accept)

        return messages
