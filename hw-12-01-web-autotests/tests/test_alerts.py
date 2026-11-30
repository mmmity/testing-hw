from playwright.sync_api import Page

from pages.alerts_page import AlertsPage


def test_alert_confirm_and_prompt_accept(page: Page):
    alerts_page = AlertsPage(page)
    alerts_page.open()

    assert alerts_page.accept_dialogs("Alert") == [
        ("alert", "Today is a working day.\nOr less likely a holiday.")
    ]
    assert alerts_page.accept_dialogs("Confirm") == [
        ("confirm", "Today is Friday.\nDo you agree?"),
        ("alert", "Yes"),
    ]
    assert alerts_page.accept_dialogs("Prompt", prompt_value="dogs") == [
        ("prompt", "Choose \"cats\" or 'dogs'.\nEnter your value:"),
        ("alert", "User value: dogs"),
    ]
