import { saveCrud } from "src/components/general/crud/utils/saveCrud";
import { downloadFileFromPublic } from "./downloadFile";

const RESUME_MODEL_URL =
  "https://preparame-backend.s3.sa-east-1.amazonaws.com/others/Modelo+1+-+CV+Nome+Sobrenome+-+%C3%81rea++(1).docx";

function downloadLinkedinCovers() {
  downloadFileFromPublic("Capas.zip");
  saveCrud("clicks", { name: "Capas de Linkedin" });
}

function downloadCommonQuestions() {
  downloadFileFromPublic(
    "e-Book - 50 Perguntas Mais Comuns nas Entrevistas - Prepara.me.pdf"
  );
  saveCrud("clicks", { name: "E-book 50 perguntas" });
}

export { RESUME_MODEL_URL, downloadCommonQuestions, downloadLinkedinCovers };
