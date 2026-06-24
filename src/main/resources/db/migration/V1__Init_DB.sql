CREATE TABLE users (
                       id UUID PRIMARY KEY,
                       email VARCHAR(255) UNIQUE,
                       phone VARCHAR(50) UNIQUE,
                       password_hash VARCHAR(255) NOT NULL,
                       role VARCHAR(50) NOT NULL, -- 'STUDENT', 'EMPLOYER', 'ADMIN'
                       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                       updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_profiles (
                                  id UUID PRIMARY KEY,
                                  user_id UUID NOT NULL UNIQUE,
                                  first_name VARCHAR(100) NOT NULL,
                                  last_name VARCHAR(100) NOT NULL,
                                  faculty VARCHAR(150),
                                  course INT,
    -- Специфичные флаги для ВУЗа, о которых мы говорили раньше
                                  suitable_for_studying_combination BOOLEAN DEFAULT TRUE,
                                  resume_text TEXT,
                                  CONSTRAINT fk_student_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE vacancies (
                           id UUID PRIMARY KEY,
                           employer_id UUID NOT NULL,
                           title VARCHAR(255) NOT NULL,
                           description TEXT NOT NULL,
                           salary_from INT,
                           salary_to INT,
                           is_internship BOOLEAN DEFAULT FALSE, -- флаг стажировки для студентов
                           created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                           CONSTRAINT fk_vacancy_employer FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE
);