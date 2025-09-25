import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Download, RefreshCw, CheckCircle, Copy, Sparkles } from "lucide-react";
import QRCode from "qrcode";

const Result = () => {
  const canvasRef = useRef(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [copied, setCopied] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { qrisData, amount } = location.state || {};

  console.log("Result menerima qrisData:", qrisData);
  console.log("Amount:", amount);

  useEffect(() => {
    console.log("useEffect jalan, qrisData:", qrisData);

    if (!qrisData) {
      console.log("Tidak ada qrisData, berhenti loading");
      setIsGenerating(false);
      return;
    }

    setTimeout(async () => {
      console.log("Mulai generate QR...");
      if (canvasRef.current) {
        console.log("Canvas ditemukan:", canvasRef.current);
        try {
          await QRCode.toCanvas(canvasRef.current, qrisData, {
            width: 300,
            margin: 2,
            color: { dark: "#000000", light: "#ffffff" },
          });
          console.log("QR berhasil digambar");
          setIsGenerating(false);
        } catch (err) {
          console.error("Gagal generate QR:", err);
          setIsGenerating(false);
        }
      } else {
        console.error("Canvas belum tersedia!");
        setIsGenerating(false);
      }
    }, 1500);
  }, [qrisData]);

  const downloadQR = () => {
    const canvas = canvasRef.current;
    const link = document.createElement("a");
    link.download = `qris-${amount}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(qrisData);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRestart = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {!isGenerating && (
          <div className="fixed inset-0 pointer-events-none flex items-center justify-center">
            <div className="animate-ping absolute inline-flex h-32 w-32 rounded-full bg-green-400 opacity-20"></div>
          </div>
        )}

        <div className="bg-gray-800/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-700/50 p-8">
          <div className="text-center mb-6">
            <div
              className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 transition-all duration-500 ${
                isGenerating
                  ? "bg-gradient-to-br from-blue-500 to-purple-600"
                  : "bg-gradient-to-br from-green-500 to-emerald-600"
              }`}
            >
              {isGenerating ? (
                <Sparkles className="w-8 h-8 text-white animate-pulse" />
              ) : (
                <CheckCircle className="w-8 h-8 text-white animate-bounce" />
              )}
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {isGenerating ? "Generating QRIS..." : "QRIS Generated!"}
            </h1>
            {amount && (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full">
                <span className="text-green-400 text-sm font-medium">
                  Amount:
                </span>
                <span className="text-white font-bold">
                  Rp {Number(amount).toLocaleString("id-ID")}
                </span>
              </div>
            )}
          </div>

          <div className="relative mb-6">
            <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl p-1">
              <div className="bg-gray-900 rounded-2xl p-6 flex items-center justify-center">
                {isGenerating ? (
                  <div className="w-[300px] h-[300px] flex items-center justify-center">
                    <div className="relative">
                      <div className="w-20 h-20 border-4 border-gray-700 border-t-blue-500 rounded-full animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 border-4 border-gray-700 border-t-purple-500 rounded-full animate-spin animate-reverse"></div>
                      </div>
                    </div>
                  </div>
                ) : null}
                <canvas
                  ref={canvasRef}
                  className={`rounded-lg transition-opacity duration-500 ${
                    isGenerating ? "opacity-0 absolute" : "opacity-100 relative"
                  }`}
                  width={300}
                  height={300}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={downloadQR}
              disabled={isGenerating}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${
                isGenerating
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-lg hover:shadow-green-500/25 transform hover:-translate-y-0.5 active:translate-y-0"
              }`}
            >
              <Download className="w-5 h-5" />
              Download
            </button>

            <button
              onClick={handleRestart}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-semibold transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <RefreshCw className="w-5 h-5" />
              Restart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Result;
