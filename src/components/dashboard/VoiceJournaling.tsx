import { useState, useRef } from "react";
import { Mic, MicOff, Loader2, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface VoiceJournalingProps {
  onTranscription: (title: string, content: string) => void;
  onCancel: () => void;
}

const VoiceJournaling = ({ onTranscription, onCancel }: VoiceJournalingProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcribedText, setTranscribedText] = useState("");
  const [title, setTitle] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach((track) => track.stop());
        await transcribeAudio(audioBlob);
      };

      mediaRecorder.start(1000);
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);

      toast.info("Recording started. Speak your journal entry...");
    } catch (error) {
      console.error("Error starting recording:", error);
      toast.error("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    setIsTranscribing(true);

    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/transcribe-audio`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Transcription failed");
      }

      const data = await response.json();
      setTranscribedText(data.text);
      toast.success("Transcription complete! Review and save your entry.");
    } catch (error) {
      console.error("Error transcribing audio:", error);
      toast.error("Failed to transcribe audio. Please try again.");
    } finally {
      setIsTranscribing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSave = () => {
    if (!title.trim()) {
      toast.error("Please add a title for your journal entry");
      return;
    }
    if (!transcribedText.trim()) {
      toast.error("No content to save");
      return;
    }
    onTranscription(title, transcribedText);
  };

  return (
    <div className="space-y-6 p-6 bg-card rounded-2xl border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Mic className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold">Voice Journal</h3>
            <p className="text-sm text-muted-foreground">Speak your thoughts, we'll transcribe them</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onCancel}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Recording Controls */}
      <div className="flex flex-col items-center gap-4 py-8">
        {isTranscribing ? (
          <div className="text-center">
            <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Transcribing your voice...</p>
          </div>
        ) : isRecording ? (
          <>
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-red-500/20 flex items-center justify-center animate-pulse">
                <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center">
                  <MicOff className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-background px-3 py-1 rounded-full border">
                <span className="text-sm font-mono">{formatTime(recordingTime)}</span>
              </div>
            </div>
            <Button variant="destructive" onClick={stopRecording} className="mt-8">
              <MicOff className="w-4 h-4 mr-2" /> Stop Recording
            </Button>
          </>
        ) : !transcribedText ? (
          <>
            <Button
              variant="hero"
              size="lg"
              onClick={startRecording}
              className="w-32 h-32 rounded-full"
            >
              <Mic className="w-12 h-12" />
            </Button>
            <p className="text-muted-foreground text-center">
              Tap to start recording your journal entry
            </p>
          </>
        ) : null}
      </div>

      {/* Transcribed Text */}
      {transcribedText && (
        <div className="space-y-4">
          <Input
            placeholder="Give your entry a title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="font-display text-lg"
          />
          <Textarea
            value={transcribedText}
            onChange={(e) => setTranscribedText(e.target.value)}
            rows={6}
            placeholder="Your transcribed text will appear here..."
            className="resize-none"
          />
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setTranscribedText("")} className="flex-1">
              <Mic className="w-4 h-4 mr-2" /> Record Again
            </Button>
            <Button variant="hero" onClick={handleSave} className="flex-1">
              <FileText className="w-4 h-4 mr-2" /> Save Entry
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceJournaling;
