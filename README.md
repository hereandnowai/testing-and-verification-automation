# Testing and Verification Automation

An AI-powered assistant that automates the testing and verification of electronic circuits and systems. This application simulates inputs, validates outputs, detects faults, and provides comprehensive reliability reports in real time, powered by Google's Gemini API.

Built by **HERE AND NOW AI – Artificial Intelligence Research Institute**.

---

## 🚀 About The Project

This project introduces **Circuit-Sage**, an expert AI assistant designed to streamline the electronic circuit verification process. It caters to various roles within the electronics lifecycle, from design to production. By leveraging the multimodal capabilities of the Gemini API, the application can analyze circuit schematics and descriptions to perform simulated tests, identify potential faults, and offer actionable suggestions for improvement.

The user interface is designed to be modern, intuitive, and responsive, providing a seamless experience for circuit designers, quality engineers, and production technicians.

---

## ✨ Features

-   **🤖 AI-Powered Analysis**: Utilizes Google Gemini to perform in-depth analysis of electronic circuits.
-   **👤 Role-Based Workflow**: Tailored experience for different user roles (Designer, Engineer, Technician).
-   **📁 Flexible Inputs**: Supports both visual schematic uploads (images) and textual descriptions or netlists.
-   **📊 Interactive Dashboard**: Presents verification results in a clear, tabbed interface (Summary, Test Log, Fault Analysis).
-   **🔍 Comprehensive Reports**: Generates detailed reports including an overall assessment, test logs, fault analysis with severity levels, and corrective suggestions.
-   **⬇️ Multiple Export Options**: Easily export detailed reports in **PDF**, **CSV**, or **Email** formats.
-   **🗣️ Voice Command Integration**: Control the application hands-free. Start tests, re-run simulations, and have results read aloud.
-   **📱 Responsive Design**: Fully functional across desktop and mobile devices with a sleek, modern UI built with Tailwind CSS.
-   **✅ Manual Override**: Allows users to manually mark a failed or warning report as 'Verified'.

---

## 🛠️ Tech Stack

This project is built with a modern frontend stack:

-   **Frontend:** [React](https://reactjs.org/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/)
-   **AI Engine:** [Google Gemini API](https://ai.google.dev/) (`gemini-2.5-flash`) via `@google/genai`
-   **Report Generation:** [jsPDF](https://github.com/parallax/jsPDF) & [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable)
-   **Voice Recognition:** Web Speech API

---

## ⚙️ Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

-   A Google API Key for the Gemini API. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).
-   Node.js and npm (or yarn) installed on your machine.

### Installation & Setup

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/your-repo-name.git
    cd your-repo-name
    ```

2.  **Install NPM packages:**
    ```sh
    npm install
    ```

3.  **Set up your environment variables:**
    The application expects the Google API Key to be available as an environment variable (`process.env.API_KEY`). How you set this will depend on your deployment environment. For local development, you might use a `.env` file with a tool like `dotenv`.

4.  **Run the development server:**
    This will depend on your project setup, but a common command is:
    ```sh
    npm start
    ```
    The application should now be running locally.

---

## 📖 Usage

1.  **Select Your Role**: Choose from Circuit Designer, Quality Engineer, or Production Technician to begin.
2.  **Provide Circuit Details**:
    -   Drag and drop or upload a schematic image.
    -   Alternatively, provide a textual description or netlist of the circuit.
    -   Describe the circuit's expected output behavior.
3.  **Configure Test Environment**: Select whether to simulate tests in a virtual environment (`Simulation`) or for a physical setup (`Real Hardware`).
4.  **Start Verification**: Click "Start Verification Test" to send the data to the AI for analysis.
5.  **Analyze Results**:
    -   View the overall pass/fail/warning status on the **Summary** tab.
    -   Drill down into individual test cases in the **Test Log** tab.
    -   Examine detected issues, their severity, and recommended solutions in the **Fault Analysis** tab.
6.  **Export & Share**: Use the buttons to download the report as a PDF/CSV or to compose an email with the report details.

---

## 📁 Project Structure

```
/
├── public/
├── src/
│   ├── components/      # UI Components (Header, Footer, Inputs, etc.)
│   ├── hooks/           # Custom React Hooks (useVoiceCommands)
│   ├── services/        # API services (geminiService.ts)
│   ├── App.tsx          # Main application component and state logic
│   ├── constants.ts     # Application constants and branding
│   ├── index.tsx        # React entry point
│   └── types.ts         # TypeScript type definitions
├── index.html           # Main HTML file
└── README.md            # This file
```

---

## 💡 Credits

-   Created by **Aadhithiyan.T**
-   Project by **HERE AND NOW AI – Artificial Intelligence Research Institute**

For queries, collaborations, or AI workshops, reach out to:
-   **Email**: [info@hereandnowai.com](mailto:info@hereandnowai.com)
-   **Website**: [www.hereandnowai.com](https://www.hereandnowai.com)
-   **LinkedIn**: [hereandnowai](https://www.linkedin.com/company/hereandnowai/)
