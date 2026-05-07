-- =============================================
-- EduManage Pro - Full Schema (SQL Server)
-- All tables for the application including new modules
-- =============================================

-- 1. User (auth & roles) - table name _user (reserved word)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[_user]') AND type in (N'U'))
BEGIN
    CREATE TABLE _user (
        id INT IDENTITY(1,1) PRIMARY KEY,
        email NVARCHAR(255) NOT NULL UNIQUE,
        password NVARCHAR(255) NOT NULL,
        role NVARCHAR(50) NOT NULL CHECK (role IN ('ADMIN', 'TEACHER', 'STUDENT', 'PARENT'))
    );
END
GO

-- 2. Student
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[student]') AND type in (N'U'))
BEGIN
    CREATE TABLE student (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT,
        first_name NVARCHAR(255),
        last_name NVARCHAR(255),
        phone NVARCHAR(100),
        address NVARCHAR(500),
        dob DATE,
        enrollment_date DATE,
        status NVARCHAR(50),
        verified BIT,
        parent_email NVARCHAR(255),
        FOREIGN KEY (user_id) REFERENCES _user(id)
    );
END
GO

-- 3. Teacher
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[teacher]') AND type in (N'U'))
BEGIN
    CREATE TABLE teacher (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT,
        first_name NVARCHAR(255),
        last_name NVARCHAR(255),
        phone NVARCHAR(100),
        qualification NVARCHAR(255),
        subject_specialization NVARCHAR(255),
        FOREIGN KEY (user_id) REFERENCES _user(id)
    );
END
GO

-- 4. TuitionClass (classes/courses)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[tuition_class]') AND type in (N'U'))
BEGIN
    CREATE TABLE tuition_class (
        id INT IDENTITY(1,1) PRIMARY KEY,
        teacher_id INT,
        class_name NVARCHAR(255),
        subject NVARCHAR(255),
        grade NVARCHAR(50),
        schedule NVARCHAR(255),
        monthly_fee FLOAT,
        FOREIGN KEY (teacher_id) REFERENCES teacher(id)
    );
END
GO

-- 5. Enrollment (student-course allocation)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[enrollment]') AND type in (N'U'))
BEGIN
    CREATE TABLE enrollment (
        id INT IDENTITY(1,1) PRIMARY KEY,
        student_id INT NOT NULL,
        class_id INT NOT NULL,
        enrollment_date DATE,
        status NVARCHAR(50),
        FOREIGN KEY (student_id) REFERENCES student(id),
        FOREIGN KEY (class_id) REFERENCES tuition_class(id)
    );
END
GO

-- 6. Attendance
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[attendance]') AND type in (N'U'))
BEGIN
    CREATE TABLE attendance (
        id INT IDENTITY(1,1) PRIMARY KEY,
        enrollment_id INT NOT NULL,
        date DATE NOT NULL,
        status NVARCHAR(50),
        remarks NVARCHAR(500),
        session_token NVARCHAR(255),
        check_in_time DATETIME2,
        attendance_type NVARCHAR(50),
        FOREIGN KEY (enrollment_id) REFERENCES enrollment(id)
    );
END
GO

-- 7. Payment
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[payment]') AND type in (N'U'))
BEGIN
    CREATE TABLE payment (
        id INT IDENTITY(1,1) PRIMARY KEY,
        student_id INT NOT NULL,
        class_id INT,
        amount FLOAT,
        payment_date DATE,
        billing_month NVARCHAR(100),
        payment_method NVARCHAR(50),
        status NVARCHAR(50),
        receipt_number NVARCHAR(100),
        FOREIGN KEY (student_id) REFERENCES student(id),
        FOREIGN KEY (class_id) REFERENCES tuition_class(id)
    );
END
GO

-- 8. Exam
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[exam]') AND type in (N'U'))
BEGIN
    CREATE TABLE exam (
        id INT IDENTITY(1,1) PRIMARY KEY,
        class_id INT NOT NULL,
        exam_name NVARCHAR(255),
        exam_type NVARCHAR(50),
        exam_date DATE,
        total_marks FLOAT,
        FOREIGN KEY (class_id) REFERENCES tuition_class(id)
    );
END
GO

-- 9. ExamResult
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[exam_result]') AND type in (N'U'))
BEGIN
    CREATE TABLE exam_result (
        id INT IDENTITY(1,1) PRIMARY KEY,
        exam_id INT NOT NULL,
        student_id INT NOT NULL,
        marks_obtained FLOAT,
        grade NVARCHAR(10),
        remarks NVARCHAR(500),
        FOREIGN KEY (exam_id) REFERENCES exam(id),
        FOREIGN KEY (student_id) REFERENCES student(id)
    );
END
GO

-- 10. Batch (course/batch allocation)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[batch]') AND type in (N'U'))
BEGIN
    CREATE TABLE batch (
        id INT IDENTITY(1,1) PRIMARY KEY,
        class_id INT,
        name NVARCHAR(255),
        start_date DATE,
        end_date DATE,
        FOREIGN KEY (class_id) REFERENCES tuition_class(id)
    );
END
GO

-- 11. FeeStructure (monthly/term fee structures)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[fee_structure]') AND type in (N'U'))
BEGIN
    CREATE TABLE fee_structure (
        id INT IDENTITY(1,1) PRIMARY KEY,
        class_id INT,
        term_label NVARCHAR(100),
        fee_type NVARCHAR(50),
        amount FLOAT,
        due_date DATE,
        FOREIGN KEY (class_id) REFERENCES tuition_class(id)
    );
END
GO

-- 12. Branch (multi-branch support)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[branch]') AND type in (N'U'))
BEGIN
    CREATE TABLE branch (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255),
        address NVARCHAR(500)
    );
END
GO

-- 13. TimetableSlot (scheduling)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[timetable_slot]') AND type in (N'U'))
BEGIN
    CREATE TABLE timetable_slot (
        id INT IDENTITY(1,1) PRIMARY KEY,
        class_id INT NOT NULL,
        branch_id INT NOT NULL,
        day_of_week INT,
        start_time TIME,
        end_time TIME,
        room NVARCHAR(100),
        FOREIGN KEY (class_id) REFERENCES tuition_class(id),
        FOREIGN KEY (branch_id) REFERENCES branch(id)
    );
END
GO

-- 14. Announcement (notifications & communication)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[announcement]') AND type in (N'U'))
BEGIN
    CREATE TABLE announcement (
        id INT IDENTITY(1,1) PRIMARY KEY,
        title NVARCHAR(500),
        body NVARCHAR(2000),
        role_target NVARCHAR(50),
        created_by_id INT,
        created_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (created_by_id) REFERENCES _user(id)
    );
END
GO

-- 15. AuditLog (activity logs & governance)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[audit_log]') AND type in (N'U'))
BEGIN
    CREATE TABLE audit_log (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT,
        action NVARCHAR(100),
        entity_type NVARCHAR(100),
        entity_id NVARCHAR(100),
        details NVARCHAR(1000),
        created_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES _user(id)
    );
END
GO

-- 16. Notification (parent alerts, reminders)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[notification]') AND type in (N'U'))
BEGIN
    CREATE TABLE notification (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        title NVARCHAR(255),
        message NVARCHAR(500),
        type NVARCHAR(50),
        [read] BIT DEFAULT 0,
        created_at DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (user_id) REFERENCES _user(id)
    );
END
GO

-- =============================================
-- Optional: Add new columns to existing tables
-- (Run only if tables were created before these columns existed)
-- =============================================

-- Add new columns to student if missing
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[student]') AND name = 'verified')
    ALTER TABLE student ADD verified BIT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[student]') AND name = 'parent_email')
    ALTER TABLE student ADD parent_email NVARCHAR(255) NULL;
GO

-- Add new columns to attendance if missing
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[attendance]') AND name = 'session_token')
    ALTER TABLE attendance ADD session_token NVARCHAR(255) NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[attendance]') AND name = 'check_in_time')
    ALTER TABLE attendance ADD check_in_time DATETIME2 NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[attendance]') AND name = 'attendance_type')
    ALTER TABLE attendance ADD attendance_type NVARCHAR(50) NULL;
GO

-- Add new columns to payment if missing
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[payment]') AND name = 'receipt_number')
    ALTER TABLE payment ADD receipt_number NVARCHAR(100) NULL;
GO

-- Add new column to exam if missing
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[exam]') AND name = 'exam_type')
    ALTER TABLE exam ADD exam_type NVARCHAR(50) NULL;
GO
