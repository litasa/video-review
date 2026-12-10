// Frame rates above this are taken for a timebase, such as 90000/1, rather than a real rate.
const MAX_FPS = 240;

// ffprobe's video stream rates as "num/den" strings; avg_frame_rate first, since r_frame_rate can be a timebase for variable frame rate video.
export function parseFrameRate(stream: { avg_frame_rate?: string; r_frame_rate?: string } | undefined): number | null {
    for (const rate of [stream?.avg_frame_rate, stream?.r_frame_rate]) {
        const [num, den] = String(rate).split("/").map(Number);
        const fps = num / den;
        if (fps > 0 && fps <= MAX_FPS) {
            return fps;
        }
    }
    return null;
}

// The time `step` frames away from `time`, kept within the video.
export function stepFrameTime(time: number, fps: number, duration: number, step: number): number {
    // A thousandth of a frame of slack, so a time just short of a frame start counts as that frame.
    const frame = Math.floor(time * fps + 0.001) + step;
    const lastFrame = Math.ceil(duration * fps) - 1;
    // The middle of the frame, so rounding in the browser cannot land on its neighbour.
    const target = (Math.min(Math.max(frame, 0), lastFrame) + 0.5) / fps;
    return Math.min(target, duration);
}
