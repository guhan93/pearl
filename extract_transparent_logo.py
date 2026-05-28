import os
from PIL import Image

def process_logo(input_path, output_white_path, output_black_path):
    try:
        # Load the JPEG logo
        img = Image.open(input_path).convert("RGB")
        width, height = img.size
        
        # Create new RGBA images
        img_white = Image.new("RGBA", (width, height))
        img_black = Image.new("RGBA", (width, height))
        
        pixels = img.load()
        pixels_white = img_white.load()
        pixels_black = img_black.load()
        
        for y in range(height):
            for x in range(width):
                r, g, b = pixels[x, y]
                
                # Calculate brightness (greyscale)
                # Pure white is 255, pure black is 0
                brightness = int(0.299 * r + 0.587 * g + 0.114 * b)
                
                # Alpha is high for dark pixels, low for white pixels
                # Add a threshold and contrast enhancement for perfect edge blending
                if brightness > 245:
                    alpha = 0
                elif brightness < 80:
                    alpha = 255
                else:
                    # Linearly map 80-245 to 255-0
                    alpha = int(255 * (245 - brightness) / (245 - 80))
                    
                if alpha > 0:
                    # White logo: solid white (255, 255, 255) with calculated alpha
                    pixels_white[x, y] = (255, 255, 255, alpha)
                    
                    # Original/Black logo: keep original gold/black colors, with calculated alpha
                    pixels_black[x, y] = (r, g, b, alpha)
                else:
                    pixels_white[x, y] = (255, 255, 255, 0)
                    pixels_black[x, y] = (0, 0, 0, 0)
                    
        # Save output images
        img_white.save(output_white_path, "PNG")
        img_black.save(output_black_path, "PNG")
        print(f"Successfully processed logo assets:")
        print(f"  - White transparent: {output_white_path}")
        print(f"  - Original transparent: {output_black_path}")
    except Exception as e:
        print(f"Error processing logo: {e}")

if __name__ == "__main__":
    process_logo("PEARL_LOGO_flow.jpg", "webapp/assets/img/logo_white.png", "webapp/assets/img/logo_black.png")
