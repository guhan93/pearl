from PIL import Image

def make_transparent(img_path, output_path):
    try:
        img = Image.open(img_path).convert("RGBA")
        data = img.getdata()
        
        newData = []
        for item in data:
            # Check if pixel is white or close to white
            # (R, G, B, A)
            if item[0] > 240 and item[1] > 240 and item[2] > 240:
                newData.append((255, 255, 255, 0)) # Transparent
            else:
                newData.append(item)
                
        img.putdata(newData)
        img.save(output_path, "PNG")
        print(f"Saved {output_path}")
    except Exception as e:
        print(f"Error processing {img_path}: {e}")

if __name__ == "__main__":
    make_transparent("webapp/assets/img/logo.png", "webapp/assets/img/logo.png")
