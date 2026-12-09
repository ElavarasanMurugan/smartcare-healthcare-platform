# OCR Medical Report Scanner (Spring Boot + Gemini API + Supabase)

A multilingual Spring Boot application that analyzes uploaded medical reports (images or PDFs) using the **Google Gemini API**, presents elderly- and child-friendly visual charts & plain-language explanations, and stores structured results in **Supabase**.

## Project Structure
```text
src/main/java/com/medical/ocr/
├── OcrScannerApplication.java
├── config/
│   ├── AppProperties.java
│   └── RestClientConfig.java
├── controller/
│   └── MedicalReportController.java
├── service/
│   ├── GeminiOcrService.java
│   └── MedicalReportService.java
├── repo/
│   ├── MedicalReportRepository.java
│   └── SupabaseMedicalReportRepository.java
├── entity/
│   └── MedicalReportEntity.java
├── dto/
│   ├── AnalyzeReportResponseDto.java
│   ├── ApiErrorDto.java
│   └── MedicalReportAnalysisDto.java
└── exceptionHandler/
    ├── ExternalApiException.java
    ├── GlobalExceptionHandler.java
    └── ResourceNotFoundException.java
```

## Key Features
- **Multilingual Support**: Supports **English (`en`)**, **Tamil (`ta`)**, **Hindi (`hi`)**, **Telugu (`te`)**, **French (`fr`)**, and **Spanish (`es`)** across both the UI and Gemini OCR explanations.
- **Elderly & Child Friendly Visuals**:
  - `A+ Easy Read` large-text toggle
  - Overall Balance Doughnut Chart, Safe-Zone Comparison Bar Chart, and Polar Health Snapshot
  - Traffic-light biomarker gauge cards (`LOW` / `NORMAL` / `HIGH` / `CRITICAL`) with simple analogies
- **Automatic Gemini Key Rotation**: Cycles through `OCR_1_API_KEY`..`OCR_4_API_KEY` on rate limits or errors.
- **Supabase Persistence**: Stores and retrieves reports via Supabase PostgREST (`/rest/v1/medical_reports`).

## Setup & Run
1. Run [`supabase/schema.sql`](supabase/schema.sql) in your Supabase **SQL Editor**.
2. Verify `.env` contains your Gemini API keys and Supabase credentials.
3. Run the application:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
4. Open `http://localhost:8080`.
