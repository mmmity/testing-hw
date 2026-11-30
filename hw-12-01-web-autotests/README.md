## Веб-автотесты

Для тестирования использую фреймворк `playwright`. Тестирую три сценария:

- [alerts](http://www.uitestingplayground.com/alerts) - по кнопкам спавнятся алерты, мой тест их проверяет и выходит из них, а в формочке пишет текст
- [click](http://www.uitestingplayground.com/click) - после клика на кнопку у нее появляется новый css-класс (цвет меняется)
- [text input](http://www.uitestingplayground.com/textinput) - пользовательский текст используется правильно после dom-события (клик на кнопку)

Запуск (из папки домашки):

1. Сначала стоит создать виртуальную среду: `python -m venv .venv; source .venv/bin/activate`
2. Установить зависимости: `pip install -r requirements.txt` 
3. Запустить тесты через pytest: `python -m pytest .`
4. Для генерации allure репорта, передаем alluredir: `python -m pytest tests -v --alluredir=allure-results`
5. Посмотреть результат allure: `allure serve allure-results`

Скриншот отчета:

![allure](allure.png)