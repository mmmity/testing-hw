from playwright.sync_api import Page, expect

from pages.text_input_page import TextInputPage


def test_button_displays_entered_text(page: Page):
    text_input_page = TextInputPage(page)
    text_input_page.open()

    new_name = "This aint no state property"
    text_input_page.rename_button(new_name)

    expect(text_input_page.button).to_have_text(new_name)
