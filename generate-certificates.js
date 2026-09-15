const fs = require('fs');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

// Daftar nama yang akan dibuatkan sertifikat
const names = [
    "Budi Santoso",
    "Siti Aminah",
    "Joko Widodo",
    "Mega Wati",
    "Agus Harimurti"
];

async function generateCertificates() {
    // 1. Baca template sertifikat (pastikan file template.pdf ada)
    // Jika belum punya template, kita buat halaman kosong sebagai contoh
    let templateBytes;
    try {
        templateBytes = fs.readFileSync('template.pdf');
    } catch (err) {
        console.log("File template.pdf tidak ditemukan. Membuat template kosong sementara...");
        const doc = await PDFDocument.create();
        const page = doc.addPage([842, 595]); // Ukuran A4 Landscape
        templateBytes = await doc.save();
    }

    // Buat folder output jika belum ada
    if (!fs.existsSync('output_sertifikat')){
        fs.mkdirSync('output_sertifikat');
    }

    for (const name of names) {
        // 2. Load template PDF
        const pdfDoc = await PDFDocument.load(templateBytes);
        
        // Embed font (Helvtica adalah font bawaan standard)
        const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        
        // Ambil halaman pertama
        const pages = pdfDoc.getPages();
        const firstPage = pages[0];
        
        // Ambil ukuran halaman
        const { width, height } = firstPage.getSize();
        
        // 3. Tulis nama ke dalam PDF
        // Hitung lebar text untuk menempatkan teks di tengah (center)
        const fontSize = 40;
        const textWidth = font.widthOfTextAtSize(name, fontSize);
        
        firstPage.drawText(name, {
            x: (width / 2) - (textWidth / 2),
            y: height / 2, // Posisi vertikal (atur sesuai template Anda)
            size: fontSize,
            font: font,
            color: rgb(0.2, 0.2, 0.2), // Warna teks (dark grey)
        });

        // 4. Simpan ke file baru
        const pdfBytes = await pdfDoc.save();
        const fileName = `output_sertifikat/Sertifikat_${name.replace(/\s+/g, '_')}.pdf`;
        fs.writeFileSync(fileName, pdfBytes);
        
        console.log(`✅ Sertifikat berhasil dibuat untuk: ${name}`);
    }
    
    console.log("Semua sertifikat selesai di-generate!");
}

generateCertificates().catch(err => console.error(err));
