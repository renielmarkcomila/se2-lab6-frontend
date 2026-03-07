<template>
  <div class="wellness-app">
    <div class="blob-1"></div>
    <div class="blob-2"></div>

    <div class="content-wrapper">
      <header class="hero">
        <div class="logo-container">
          <span class="logo-icon">🌿</span>
        </div>
        <h1>Mindful Tracker</h1>
        <p class="subtitle">Documenting your mental health journey with AI clarity.</p>
      </header>

      <div class="main-layout">
        <section class="card glass input-section">
          <div class="card-header">
            <h3>Daily Check-in</h3>
            <span class="date-badge">{{ new Date().toLocaleDateString() }}</span>
          </div>

          <div class="mood-selector">
            <div class="emoji-display animate-bounce">{{ moodEmoji }}</div>
            <input v-model="newEntry.mood_level" type="range" min="1" max="10" class="slider">
            <div class="score-display">
              <span class="label">Energy Level:</span>
              <span class="value">{{ newEntry.mood_level }}<small>/10</small></span>
            </div>
          </div>
          
          <div class="input-group">
            <label>What's on your mind, Reniel?</label>
            <textarea 
              v-model="newEntry.journal_entry" 
              placeholder="Express yourself freely..."
            ></textarea>
          </div>

          <transition name="fade">
            <div v-if="aiMessage" class="ai-box">
              <div class="ai-header">
                <span class="sparkle">✨</span> <strong>AI Insights</strong>
              </div>
              <p>{{ aiMessage }}</p>
            </div>
          </transition>

          <button @click="saveMood" class="btn-gradient" :disabled="isSubmitting">
            <span v-if="!isSubmitting">Save Reflection</span>
            <span v-else class="loader"></span>
          </button>
        </section>

        <section class="history-section">
          <div class="section-header">
            <h3>Recent Reflections</h3>
            <span class="count-pill">{{ history.length }} entries</span>
          </div>

          <div class="history-scroll">
            <div v-if="history.length === 0" class="empty-state">
              <div class="empty-icon">📝</div>
              <p>Your journey starts here. Write your first entry!</p>
            </div>

            <div v-for="item in history" :key="item.id" class="mood-card glass-hover">
              <div class="mood-indicator" :style="{ background: getMoodColor(item.mood_level) }">
                {{ item.mood_level }}
              </div>
              <div class="mood-content">
                <div class="mood-top">
                  <span class="entry-date">{{ new Date(item.created_at).toLocaleString([], {hour: '2-digit', minute:'2-digit', month:'short', day:'numeric'}) }}</span>
                </div>
                <p class="journal-text">{{ item.mood_text }}</p>
                <div v-if="item.ai_response" class="ai-response-mini">
                  <span class="ai-tag">AI</span> {{ item.ai_response }}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

const history = ref([]);
const isSubmitting = ref(false);
const aiMessage = ref('');
const newEntry = ref({ mood_level: 5, journal_entry: '' });

const API_URL = 'https://se2-lab6-backend.onrender.com';

const moodEmoji = computed(() => {
  const val = newEntry.value.mood_level;
  if (val <= 2) return '😫';
  if (val <= 4) return '😕';
  if (val <= 6) return '😐';
  if (val <= 8) return '🙂';
  return '🤩';
});

const fetchHistory = async () => {
  try {
    const res = await axios.get(`${API_URL}/moods`);
    history.value = res.data;
  } catch (err) { console.error("Cloud Fetch Error:", err); }
};

const saveMood = async () => {
  if (!newEntry.value.journal_entry) return alert("Write a note first!");
  isSubmitting.value = true;
  aiMessage.value = ''; 
  
  try {
    const response = await axios.post(`${API_URL}/moods`, {
      journal_entry: newEntry.value.journal_entry,
      mood_level: parseInt(newEntry.value.mood_level)
    });
    
    aiMessage.value = response.data.ai_response;
    newEntry.value.journal_entry = '';
    await fetchHistory();
  } catch (err) {
    alert("API Error: Make sure your Render server is awake!");
  } finally { isSubmitting.value = false; }
};

const getMoodColor = (s) => s >= 8 ? '#4ade80' : s >= 5 ? '#facc15' : '#fb923c';
onMounted(fetchHistory);
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap');

.wellness-app { 
  background-color: #f8fafc;
  min-height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  font-family: 'Plus Jakarta Sans', sans-serif;
  color: #1e293b;
  position: relative;
  overflow-x: hidden;
}

/* Background Blobs for depth */
.blob-1 { position: absolute; top: -100px; right: -100px; width: 400px; height: 400px; background: #dcfce7; border-radius: 50%; filter: blur(80px); z-index: 0; }
.blob-2 { position: absolute; bottom: -100px; left: -100px; width: 400px; height: 400px; background: #fef9c3; border-radius: 50%; filter: blur(80px); z-index: 0; }

.content-wrapper { width: 100%; max-width: 1100px; padding: 40px 20px; z-index: 1; }

.hero { text-align: center; margin-bottom: 50px; }
.logo-container { margin-bottom: 15px; }
.logo-icon { font-size: 3rem; background: white; padding: 15px; border-radius: 25px; box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
h1 { font-size: 2.5rem; font-weight: 700; margin: 10px 0; color: #0f172a; }
.subtitle { color: #64748b; font-size: 1.1rem; }

.main-layout { display: grid; grid-template-columns: 1fr 1.3fr; gap: 40px; }
@media (max-width: 950px) { .main-layout { grid-template-columns: 1fr; } }

.card.glass { 
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 30px;
  border-radius: 30px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.04);
}

.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
.date-badge { background: #f1f5f9; padding: 5px 15px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; color: #475569; }

.mood-selector { margin-bottom: 30px; }
.emoji-display { font-size: 5.5rem; transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
.slider { width: 100%; height: 8px; border-radius: 5px; background: #e2e8f0; accent-color: #10b981; margin: 25px 0; cursor: pointer; }

.score-display { display: flex; justify-content: space-between; font-weight: 600; }
.score-display .value { color: #10b981; font-size: 1.2rem; }

textarea { 
  width: 100%; height: 140px; padding: 15px; border-radius: 18px; border: 2px solid #f1f5f9; 
  background: #f8fafc; font-size: 1rem; transition: all 0.3s; margin-top: 10px;
}
textarea:focus { outline: none; border-color: #10b981; background: white; box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1); }

.btn-gradient { 
  width: 100%; padding: 18px; margin-top: 25px; border-radius: 18px; border: none;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white; font-weight: 700; font-size: 1.1rem; cursor: pointer; transition: all 0.3s;
  box-shadow: 0 10px 20px rgba(16, 185, 129, 0.2);
}
.btn-gradient:hover { transform: translateY(-3px); box-shadow: 0 15px 25px rgba(16, 185, 129, 0.3); }

.ai-box { 
  margin-top: 25px; padding: 20px; background: #ecfdf5; border-radius: 20px; 
  border: 1px solid #d1fae5; animation: slideIn 0.4s ease-out;
}
.ai-header { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; color: #065f46; }
.ai-box p { color: #065f46; font-style: italic; font-size: 0.95rem; margin: 0; line-height: 1.5; }

.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.count-pill { background: #1e293b; color: white; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; }

.history-scroll { max-height: 70vh; overflow-y: auto; padding-right: 10px; }
.mood-card { 
  background: white; padding: 20px; border-radius: 24px; display: flex; gap: 20px; 
  margin-bottom: 15px; border: 1px solid #f1f5f9; transition: all 0.3s;
}
.mood-card:hover { transform: translateX(10px); border-color: #dcfce7; box-shadow: 0 10px 20px rgba(0,0,0,0.02); }

.mood-indicator { 
  min-width: 45px; height: 45px; border-radius: 15px; display: flex; 
  align-items: center; justify-content: center; color: white; font-weight: 800;
}

.journal-text { font-weight: 600; font-size: 1rem; margin: 5px 0; color: #334155; }
.entry-date { font-size: 0.75rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }

.ai-response-mini { 
  margin-top: 10px; font-size: 0.85rem; color: #059669; 
  background: #f0fdf4; padding: 8px 12px; border-radius: 12px;
}
.ai-tag { font-weight: 800; font-size: 0.7rem; background: #10b981; color: white; padding: 2px 6px; border-radius: 6px; margin-right: 5px; }

@keyframes slideIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>
