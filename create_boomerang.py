import subprocess
import os

def create_boomerang_video(input_path, output_path):
    print(f"Creating boomerang video for {input_path}...")
    
    # We use a filter complex to concatenate the original video and its reversed version
    # [0:v] - original video
    # [0:v]reverse - reversed video
    # [0:a] - original audio
    # [0:a]areverse - reversed audio
    
    cmd = [
        'ffmpeg',
        '-i', input_path,
        '-filter_complex', '[0:v]reverse[r];[0:v][r]concat=n=2:v=1:a=0[v]',
        '-map', '[v]',
        '-c:v', 'libx264',
        '-preset', 'slow',
        '-crf', '18',
        output_path,
        '-y'
    ]
    
    # Note: I removed audio mapping because the user previously mentioned they don't want sound
    # but the current file might have audio. Concatenating audio is harder if it's not there.
    # The user request in conversation 4b72c65f mentioned "loop forward and backward without sound".
    
    subprocess.run(cmd, check=True)

if __name__ == "__main__":
    input_file = "/Users/mj/Documents/A_windsurfStuff/Moementum/ActiveFirebase/mchakras/public/GuruVideo.mp4"
    output_file = "/Users/mj/Documents/A_windsurfStuff/Moementum/ActiveFirebase/mchakras/public/GuruVideo_pingpong.mp4"
    
    try:
        create_boomerang_video(input_file, output_file)
        print("Successfully created boomerang video.")
        
        # Backup original and replace
        # Actually, let's keep the new name for clarity in index.html for a moment
        # No, replacing is simpler for the user.
        backup_name = input_file + ".pre_pingpong.bak"
        if not os.path.exists(backup_name):
            os.rename(input_file, backup_name)
            print(f"Created backup: {backup_name}")
        else:
            print("Backup already exists.")
            
        os.rename(output_file, input_file)
        print("Original file replaced with boomerang version.")
    except Exception as e:
        print(f"Error: {e}")
