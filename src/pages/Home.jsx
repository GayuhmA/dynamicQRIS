import React, { use, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, Loader2, CheckCircle, XCircle, CreditCard } from "lucide-react";
import { readQR, generateQRIS } from "../utils/qris";

function Home() {
    const navigate = useNavigate();
    const [qrisData, setQrisData] = useState("");
    const [amount, setAmount] = useState("");
    const [status, setStatus] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleFile = async (file) => {
        if (!file) return;

        setStatus("Membaca kode QR.....");
        try {
            const data = await readQR(file);
            setStatus("QR code berhasil dibaca");
            setQrisData(data);
        } catch (error) {
            setStatus("Gagal membaca QR code");
        }
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        handleFile(file);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!qrisData || !amount) return;

        setIsLoading(true);
        
        await new Promise(resolve => setTimeout(resolve, 1500));

        try {
            const newQris = generateQRIS(qrisData, amount);
            navigate(`/${amount}`, {state: {qrisData: newQris, amount}})
            setStatus("QRIS berhasil di-generate!");
        } catch (error) {
            setStatus("Gagal generate QRIS");
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (value) => {
        const number = value.replace(/\D/g, '');
        return number.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    };

    const handleAmountChange = (e) => {
        const formatted = formatCurrency(e.target.value);
        setAmount(formatted.replace(/\./g, ''));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-lg">
                <div className="bg-gray-800/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-700/50 p-8">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4">
                            <CreditCard className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">QRIS Generator</h1>
                        <p className="text-gray-400 text-sm">Generate custom QRIS dengan nominal yang diinginkan</p>
                    </div>

                    <div className="space-y-6">
                        <div 
                            className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                                dragActive 
                                    ? 'border-blue-500 bg-blue-500/10' 
                                    : qrisData 
                                        ? 'border-green-500/50 bg-green-500/5' 
                                        : 'border-gray-600 hover:border-gray-500 bg-gray-800/30'
                            }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            
                            <Upload className={`w-10 h-10 mx-auto mb-3 ${qrisData ? 'text-green-500' : 'text-gray-500'}`} />
                            
                            <p className="text-white font-medium mb-1">
                                {qrisData ? 'QR Code berhasil dibaca' : 'Upload QR Image'}
                            </p>
                            <p className="text-gray-400 text-sm">
                                Drag & drop atau klik untuk memilih file
                            </p>
                        </div>

                        {status && (
                            <div className={`flex items-center gap-2 px-4 py-3 rounded-xl ${
                                status.includes('berhasil') 
                                    ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                                    : status.includes('Gagal')
                                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                        : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            }`}>
                                {status.includes('berhasil') && <CheckCircle className="w-4 h-4" />}
                                {status.includes('Gagal') && <XCircle className="w-4 h-4" />}
                                {status.includes('Membaca') && <Loader2 className="w-4 h-4 animate-spin" />}
                                <span className="text-sm font-medium">{status}</span>
                            </div>
                        )}

                        <div>
                            <label className="block text-gray-300 text-sm font-medium mb-2">
                                Nominal (IDR)
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
                                    Rp
                                </span>
                                <input
                                    type="text"
                                    value={formatCurrency(amount)}
                                    onChange={handleAmountChange}
                                    placeholder="0"
                                    className="w-full bg-gray-800/50 border border-gray-600 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                                />
                            </div>
                            <p className="text-gray-500 text-xs mt-1">Masukkan nominal yang diinginkan</p>
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={!qrisData || !amount || isLoading}
                            className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform ${
                                !qrisData || !amount || isLoading
                                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg hover:shadow-purple-500/25 hover:-translate-y-0.5 active:translate-y-0'
                            }`}
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Generating QRIS...
                                </span>
                            ) : (
                                'Generate QRIS'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Home;