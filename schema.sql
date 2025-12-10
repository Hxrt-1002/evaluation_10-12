SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;
SET character_set_client = utf8mb4;
SET character_set_connection = utf8mb4;
SET character_set_results = utf8mb4;
SET collation_connection = utf8mb4_unicode_ci;

-- Department table
CREATE TABLE Department (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;;

-- Employee table
CREATE TABLE Employee (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    isActive BOOLEAN DEFAULT TRUE,
    departmentId INT,
    role VARCHAR(20) DEFAULT 'employee' COMMENT 'บทบาท: admin/evaluator/employee', -- เพิ่มคอลัมน์ใหม่
    position VARCHAR(100) DEFAULT NULL COMMENT 'ตำแหน่งงาน',                       -- เพิ่มคอลัมน์ใหม่
    phoneNumber VARCHAR(20) DEFAULT NULL COMMENT 'เบอร์โทรศัพท์',                   -- เพิ่มคอลัมน์ใหม่
    FOREIGN KEY (departmentId) REFERENCES Department(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Evaluation table
CREATE TABLE Evaluation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    period VARCHAR(10) NOT NULL,
    evaluationYear INT NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Evaluation Topic table
CREATE TABLE EvaluationTopic (
    id INT AUTO_INCREMENT PRIMARY KEY,
    evaluationId INT,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    FOREIGN KEY (evaluationId) REFERENCES Evaluation(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Indicator table
CREATE TABLE Indicator (
    id INT AUTO_INCREMENT PRIMARY KEY,
    topicId INT,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    indicatorType VARCHAR(10) NOT NULL,
    evidenceDescription VARCHAR(100),
    weight DECIMAL(10,2) DEFAULT 1.00, -- เพิ่มคอลัมน์ใหม่
    FOREIGN KEY (topicId) REFERENCES EvaluationTopic(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Indicator Level table
CREATE TABLE IndicatorLevel (
    id INT AUTO_INCREMENT PRIMARY KEY,
    indicatorId INT,
    level INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    FOREIGN KEY (indicatorId) REFERENCES Indicator(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Evaluation Allocation table
CREATE TABLE EvaluationAllocation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    evaluationId INT,
    evaluatorId INT,
    evaluateeId INT,
    evaluationComment TEXT,
    evaluatorRole VARCHAR(50) DEFAULT NULL,                                 -- เพิ่มคอลัมน์ใหม่
    signatureData TEXT,                                                     -- เพิ่มคอลัมน์ใหม่
    status VARCHAR(20) DEFAULT 'pending',                                   -- เพิ่มคอลัมน์ใหม่
    signatureDate DATETIME DEFAULT NULL COMMENT 'วันที่ลงนาม',              -- เพิ่มคอลัมน์ใหม่
    submittedAt DATETIME DEFAULT NULL COMMENT 'วันที่ส่งการประเมิน',         -- เพิ่มคอลัมน์ใหม่
    -- Foreign keys
    FOREIGN KEY (evaluationId) REFERENCES Evaluation(id),
    FOREIGN KEY (evaluatorId) REFERENCES Employee(id),
    FOREIGN KEY (evaluateeId) REFERENCES Employee(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--  Self Indicator Resulr table
CREATE TABLE SelfIndicatorResult (
    id INT AUTO_INCREMENT PRIMARY KEY,
    allocationId INT,
    indicatorId INT,
    selectedLevelId INT,
    evidenceUrl VARCHAR(255),
    evidenceFilePath VARCHAR(255),
    -- FOREIGN KEY
    FOREIGN KEY (allocationId) REFERENCES EvaluationAllocation(id),
    FOREIGN KEY (indicatorId) REFERENCES Indicator(id),
    FOREIGN KEY (selectedLevelId) REFERENCES IndicatorLevel(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Indicator Result table
CREATE TABLE IndicatorResult (
    id INT AUTO_INCREMENT PRIMARY KEY,
    allocationId INT,
    indicatorId INT,
    selectedLevelId INT,
    -- FOREIGN KEY
    FOREIGN KEY (allocationId) REFERENCES EvaluationAllocation(id),
    FOREIGN KEY (indicatorId) REFERENCES Indicator(id),
    FOREIGN KEY (selectedLevelId) REFERENCES IndicatorLevel(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;