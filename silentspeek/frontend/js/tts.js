// Web Speech API Text-To-Speech (TTS) Helper
const TTS = {
    synthesis: window.speechSynthesis,
    voice: null,
    voicesList: [],
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    isSpeaking: false,
    onSpeakStart: null,
    onSpeakEnd: null,

    init() {
        if (!this.synthesis) {
            console.error('Speech synthesis not supported in this browser.');
            return;
        }

        // Load voices asynchronously (required in Chrome)
        this.loadVoices();
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = () => this.loadVoices();
        }
    },

    loadVoices() {
        this.voicesList = this.synthesis.getVoices();
        
        // Prefer natural english/google voices
        this.voice = this.voicesList.find(v => v.name.includes('Google US English') || v.name.includes('Natural')) 
                    || this.voicesList.find(v => v.lang.startsWith('en'))
                    || this.voicesList[0];
    },

    speak(text) {
        if (!this.synthesis) return;

        // Cancel previous speech immediately
        this.cancel();

        if (!text || text.trim() === '') return;

        const utterance = new SpeechSynthesisUtterance(text);
        
        if (this.voice) {
            utterance.voice = this.voice;
        }
        
        utterance.rate = this.rate;
        utterance.pitch = this.pitch;
        utterance.volume = this.volume;

        utterance.onstart = () => {
            this.isSpeaking = true;
            if (typeof this.onSpeakStart === 'function') {
                this.onSpeakStart();
            }
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            if (typeof this.onSpeakEnd === 'function') {
                this.onSpeakEnd();
            }
        };

        utterance.onerror = (e) => {
            console.error('Speech synthesis error:', e);
            this.isSpeaking = false;
            if (typeof this.onSpeakEnd === 'function') {
                this.onSpeakEnd();
            }
        };

        this.synthesis.speak(utterance);
    },

    cancel() {
        if (this.synthesis) {
            this.synthesis.cancel();
            this.isSpeaking = false;
            if (typeof this.onSpeakEnd === 'function') {
                this.onSpeakEnd();
            }
        }
    },

    setVoice(voiceName) {
        const found = this.voicesList.find(v => v.name === voiceName);
        if (found) {
            this.voice = found;
            return true;
        }
        return false;
    },

    getVoices() {
        return this.voicesList;
    }
};
