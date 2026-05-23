import { PGlite } from '@electric-sql/pglite'

export const db = new PGlite('idb://family_finance_db')

export async function initDatabase () {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS family_member (
      id_fm SERIAL PRIMARY KEY NOT NULL,
      name VARCHAR(20) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS income_source (
      id_ic_source SERIAL PRIMARY KEY NOT NULL,
      title_ic VARCHAR(21) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS income (
      id_ic SERIAL PRIMARY KEY NOT NULL,
      date DATE NOT NULL,
      id_fm INT NOT NULL,
      id_ic_source INT NOT NULL,
      amount_ic DECIMAL(10,2) NOT NULL,
      FOREIGN KEY (id_fm) REFERENCES family_member(id_fm),
      FOREIGN KEY (id_ic_source) REFERENCES income_source(id_ic_source)
    );

    CREATE TABLE IF NOT EXISTS ep_category (
      id_ep_category SERIAL PRIMARY KEY NOT NULL,
      title_ep VARCHAR(19) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id_ep SERIAL PRIMARY KEY NOT NULL,
      date DATE NOT NULL,
      id_fm INT NOT NULL,
      id_ep_category INT NOT NULL,
      FOREIGN KEY (id_fm) REFERENCES family_member(id_fm),
      FOREIGN KEY (id_ep_category) REFERENCES ep_category(id_ep_category)
    );

    CREATE TABLE IF NOT EXISTS expenses_details (
      id_d_ep SERIAL PRIMARY KEY NOT NULL,
      id_ic INT NOT NULL,
      id_ep INT NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      FOREIGN KEY (id_ic) REFERENCES income(id_ic),
      FOREIGN KEY (id_ep) REFERENCES expenses(id_ep)
    );
  `)

  // заполнение справочников базовыми данными, если они пусты
  const members = await db.query('SELECT COUNT(*) FROM family_member')
  if (Number(members.rows[0].count) === 0) {
    await db.exec(`
      INSERT INTO family_member (name) VALUES ('Мама'), ('Папа'), ('Дочь');
      INSERT INTO income_source (title_ic) VALUES ('Зарплата'), ('Премия'), ('Подработка');
      INSERT INTO ep_category (title_ep) VALUES ('Продукты'), ('Коммуналка'), ('Развлечения');
    `)
  }
}
