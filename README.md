# Գրքերի կատալոգ

Простой проект для IntelliJ IDEA: HTML/CSS/JavaScript + Java Spring Boot + MySQL.

## Запуск в IntelliJ IDEA

1. Установите MySQL Server и запустите его на `localhost:3306`.
2. Откройте в IntelliJ IDEA папку `book-catalog` или файл `pom.xml` и дождитесь загрузки Maven-зависимостей.
3. Если у MySQL заданы имя пользователя или пароль, укажите их в **Run → Edit Configurations → Environment variables**:
   - `DB_USERNAME=ваш_пользователь`
   - `DB_PASSWORD=ваш_пароль`
4. Запустите `BookCatalogApplication` из `src/main/java/com/example/bookcatalog`.
5. Откройте <http://localhost:8080>.

При старте Spring подключится к базе `book_catalog` и создаст таблицу `books`, если её ещё нет. По умолчанию используются MySQL-пользователь `root` и пустой пароль. Пароль не хранится в проекте.

## Что умеет

- Добавлять книги (`INSERT`).
- Показывать, искать и сортировать записи (`SELECT`, `WHERE`, `ORDER BY`).
- Группировать список по жанру или автору.
- Редактировать записи (`UPDATE`).
- Удалять записи (`DELETE`).
- Проверять введённые поля на сервере.

В `database.sql` есть простые примеры SQL. Создание базы и таблицы выполняется при запуске скрипта; примеры запросов оставлены комментариями, чтобы случайно не добавить или удалить данные.

## API для страницы

- `GET /api/books?search=&sortBy=title&groupBy=none`
- `GET /api/books/{id}`
- `POST /api/books`
- `PUT /api/books/{id}`
- `DELETE /api/books/{id}`

Поля книги: `title`, `author`, `genre`, `year`, `status`. Статус принимает `available` или `borrowed`.
