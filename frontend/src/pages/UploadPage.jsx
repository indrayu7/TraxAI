import { useNavigate } from "react-router-dom";
import FileUpload from "../components/FileUpload";

const UploadPage = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    setTimeout(() => navigate("/dashboard"), 1200);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] px-6 py-10">
      <div className="mx-auto max-w-xl">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[#09090B]">
            Upload statement
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Import a CSV bank statement to extract transactions, categorize spending, and score debit anomalies.
          </p>
        </div>
        <FileUpload onUploadSuccess={handleSuccess} />
      </div>
    </div>
  );
};

export default UploadPage;
