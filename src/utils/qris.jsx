import jsQR from "jsqr";

export const readQR = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const img = new Image();

    reader.onload = (event) => {
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.height = img.height;
        canvas.width = img.width;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code) {
          resolve(code.data);
        } else {
          reject(new Error("QR code not found"));
        }
      };
      img.src = event.target.result;
    };
    reader.onerror = (error) => reject(new Error("Failed read file"));
    reader.readAsDataURL(file);
  });
};

const crc16 = (data) => {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
};

const parseTLV = (qris) => {
  let i = 0;
  const result = [];
  while (i < qris.length - 4) {
    const tag = qris.substr(i, 2);
    const len = parseInt(qris.substr(i + 2, 2), 10);
    const value = qris.substr(i + 4, len);
    result.push({ tag, value });
    i += 4 + len;
    if (tag === "63") break;
  }
  return result;
};

export const generateQRIS = (staticQris, amount) => {
  if (!staticQris.startsWith("000201010211")) {
    throw new Error("Format QRIS statis tidak valid");
  }

  const qrisWithoutCRC = staticQris.slice(0, -4);

  const tlv = parseTLV(qrisWithoutCRC);

  let payload = "000201010212";

  for (const { tag, value } of tlv) {
    if (tag === "00" || tag === "01" || tag === "54" || tag === "63") continue;
    payload += tag + value.length.toString().padStart(2, "0") + value;
  }

  const amountNum = parseInt(amount, 10);
  if (!isNaN(amountNum)) {
    const amountStr = amountNum.toString();
    payload += "54" + amountStr.length.toString().padStart(2, "0") + amountStr;
  }

  payload += "6304";
  const crc = crc16(payload);
  return payload + crc;
};
