import fitz

def parse_pdf(file_path, out_file):
    out_file.write(f"\n--- Parsing {file_path} ---\n")
    try:
        doc = fitz.open(file_path)
        for i, page in enumerate(doc):
            out_file.write(f"\nPage {i + 1}:\n")
            text = page.get_text()
            out_file.write(text.strip() + "\n" if text.strip() else "[Image/No Text]\n")
        doc.close()
    except Exception as e:
        out_file.write(f"Error reading {file_path}: {e}\n")

if __name__ == "__main__":
    with open("services_output.txt", "w", encoding="utf-8") as f:
        parse_pdf("pearl broucher Gents menu -02.pdf", f)
        parse_pdf("Pearl broucher Ladies menu ---.pdf", f)
