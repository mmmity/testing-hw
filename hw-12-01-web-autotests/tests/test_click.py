import re

from playwright.sync_api import Page, expect

from pages.click_page import ClickPage


def test_button_turns_green_after_click(page: Page):
    click_page = ClickPage(page)
    click_page.open()

    success_class = re.compile(r"\bbtn-success\b")
    expect(click_page.button).not_to_have_class(success_class)

    click_page.click_button()

    expect(click_page.button).to_have_class(success_class)
