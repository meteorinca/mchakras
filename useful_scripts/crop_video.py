import subprocess
import os
import re

def get_crop_params(input_path):
    print(f"Detecting crop parameters for {input_path}...")
    # Run cropdetect on the first 10 seconds of the video
    cmd = [
        'ffmpeg',
        '-i', input_path,
        '-t', '10',
        '-vf', 'cropdetect',
        '-f', 'null',
        '-'
    ]
    
    process = subprocess.Popen(cmd, stderr=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    _, stderr = process.communicate()
    
    # Look for crop=W:H:X:Y in the output
    crops = re.findall(r'crop=(\d+:\d+:\d+:\d+)', stderr)
    if not crops:
        return None
    
    # Return the most frequent crop parameter
    from collections import Counter
    most_common = Counter(crops).most_common(1)[0][0]
    return most_common

def crop_video(input_path, output_path, crop_params):
    print(f"Cropping video with params: {crop_params}")
    cmd = [
        'ffmpeg',
        '-i', input_path,
        '-vf', f'crop={crop_params}',
        '-c:a', 'copy',
        output_path,
        '-y'
    ]
    subprocess.run(cmd, check=True)

if __name__ == "__main__":
    input_file = "/Users/mj/Documents/A_windsurfStuff/Moementum/ActiveFirebase/mchakras/public/GuruVideo.mp4"
    output_temp = "/Users/mj/Documents/A_windsurfStuff/Moementum/ActiveFirebase/mchakras/public/GuruVideo_cropped.mp4"
    
    try:
        crop_params = get_crop_params(input_file)
        if crop_params:
            crop_video(input_file, output_temp, crop_params)
            print("Successfully cropped video.")
            # Backup original and replace
            os.rename(input_file, input_file + ".bak")
            os.rename(output_temp, input_file)
            print("Original file replaced with cropped version. Backup created as .bak")
        else:
            print("Could not detect any black bars to crop.")
    except Exception as e:
        print(f"Error: {e}")
