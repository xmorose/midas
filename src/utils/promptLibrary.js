
/**
 * Generates format explanation text for AI prompts
 * @param {boolean} isRobotMode - Whether to use Robot Mode or Human-Readable format
 * @returns {string} Format explanation text
 */
function getFormatExplanation(isRobotMode) {
    if (isRobotMode) {
        return `You will be provided with musical data in a compact, AI-optimized "Robot Mode" text format. Adhere strictly to these rules:
- Global settings can be 'BPM:[number]' or 'TS:[num]/[num]'.
- Each track begins with 'TRK' on its own line, followed by 'INS:[instrument]' on the next.
- Note data format is strictly: 'pitch|start_in_beats|duration_in_beats|velocity'.
- Tracks are separated by an empty line.
`;
    }
    return `You will be provided with musical data in a human-readable text format. Adhere strictly to these rules:
- Global settings can be 'TEMPO: [bpm]' or 'TIME_SIGNATURE: [num]/[den]'.
- Each track is enclosed in 'START_TRACK' and 'END_TRACK'.
- The instrument is defined with 'INSTRUMENT: [name_or_number]'.
- Note data format is: 'NOTE: [pitch], START: [beats], DURATION: [beats], VELOCITY: [velocity]'.
`;
}

const creativeTasks = {
    add_bass_harmony: {
        title: '1. Add Bass & Harmony Foundation',
        description: 'Adds a low-end chord or bass note accompaniment to an existing melody, providing warmth and structure.',
        task: `Your Task: Based on the format rules above, analyze the provided piano loop. Your job is to compose a second, complementary piano part that provides a harmonic foundation. Do not alter the original track.

Instructions:
- The new track should be in a lower register (e.g., octaves 2-3).
- It should consist of sparse, sustained bass notes or simple block chords that align with the implied harmony of the original melody.`
    },
    add_counter_melody: {
        title: '2. Add a High Counter-Melody',
        description: 'Weaves a delicate, higher-pitched melodic line around your main theme to add intricacy and sparkle.',
        task: `Your Task: Based on the format rules above, analyze the provided piano loop. Your job is to compose a second, complementary piano part that acts as a counter-melody. Do not alter the original track.

Instructions:
- The new track should be in a higher register (e.g., octaves 5-6).
- It should be a delicate, arpeggiated, or simple melodic line that complements the original melody without overpowering it.`
    },
    compose_verse: {
        title: '3. Compose a Contrasting \'Verse\' Section',
        description: 'Takes an existing loop as the "Chorus" and composes a new, more subdued "Verse" section to build a song structure.',
        task: `Your Task: Based on the format rules above, analyze the provided 8-bar piano loop, which will serve as the powerful, emotive Chorus. Your job is to compose a new 8-bar Verse that leads into it.

Instructions for the new Verse:
- The Verse must be more intimate and subdued. Compose it in a lower register and use a noticeably lower average velocity.
- Keep the arrangement sparse with more space between notes to build anticipation.
- Arrange the final piece with the new Verse first (beats 0-32), followed immediately by the original Chorus.`
    },
    develop_b_section: {
        title: '4. Develop the Theme for a \'B-Section\'',
        description: 'Creates a musical variation of your main theme, perfect for a bridge or to make a track less repetitive.',
        task: `Your Task: Based on the format rules above, analyze the provided piano theme (the 'A-Section'). Create a new section of the same length (the 'B-Section') that is a creative, pianistic variation of the original.

Instructions:
You must use one of these specific variation techniques:
- Re-harmonization: Keep the original melody line, but write a new, more emotive chord progression underneath it.
- Textural Shift: Transform the original from block chords to flowing arpeggios, or vice-versa.
- Rhythmic Variation: Keep the original pitches and chords, but alter the rhythm to create a new feel.`
    },
    continue_idea: {
        title: '5. Continue the Musical Idea',
        description: 'Analyzes the provided musical phrase and generates a logical and satisfying continuation of the same length.',
        task: `Your Task: Based on the format rules above, analyze the provided musical phrase. Your job is to compose a continuation of the music, equal in length to the original section, that feels like a logical and musically satisfying next part. It should maintain the established key, tempo, and style.`
    },
    generate_intro: {
        title: '6. Generate a Cinematic Introduction',
        description: 'Creates a sparse, atmospheric intro based on your main loop, designed to build anticipation.',
        task: `Your Task: Based on the format rules above, analyze the provided main musical theme. Your job is to compose a new section of the same length that would serve as a cinematic introduction.

Instructions:
- The intro should be sparse, atmospheric, and build anticipation.
- Use motifs or key notes from the main theme, but present them with more space, lower velocity, or as sustained notes.
- The final output should be only the newly created introduction.`
    },
    create_arpeggios: {
        title: '7. Transform Chords into Rhythmic Arpeggios',
        description: 'Takes a track of block chords and converts it into a flowing, rhythmic arpeggiated pattern.',
        task: `Your Task: Based on the format rules above, analyze the provided track of block chords. Your job is to create a new track that transforms these chords into a flowing, rhythmic arpeggio pattern.

Instructions:
- For each chord, create a pattern of ascending or descending arpeggios using the notes of that chord.
- The rhythm should be steady (e.g., continuous eighth or sixteenth notes).
- The final output should contain only the new arpeggiated track.`
    },
    change_mood: {
        title: '8. Change the Musical Mood (Major ↔ Minor)',
        description: 'Rewrites the provided music by shifting it from a major key to its parallel minor key, or vice-versa, to alter the emotional feel.',
        task: `Your Task: Based on the format rules above, analyze the provided musical piece. Your job is to rewrite the entire piece to change its emotional mood by shifting its modality.

Instructions:
- If the original piece is in a major key, rewrite it in the parallel minor key (e.g., C Major becomes C Minor).
- If the original piece is in a minor key, rewrite it in the parallel major key (e.g., A Minor becomes A Major).
- Keep the rhythm and melodic contour as close to the original as possible.`
    },
    harmonize_melody: {
        title: '9. Harmonize a Melody Line',
        description: 'Takes a single-note melody line and adds a new track with a suitable chord progression underneath it.',
        task: `Your Task: Based on the format rules above, you are provided with a track containing a single-note melody line. Your job is to compose a new, second track containing a chord progression that harmonizes the melody.

Instructions:
- The new track should contain chords (events with multiple pitches at the same start time) that fit the melody musically.
- The chords should be simple, supportive, and establish a clear harmonic context.
- The final output should contain both the original melody track and the new harmony track.`
    }
};

/**
 * Generates a complete AI prompt with format rules, task, and MIDI data
 * @param {string} presetId - ID of the creative task preset
 * @param {string} midiText - The MIDI text data
 * @param {boolean} isRobotMode - Whether the data is in Robot Mode format
 * @returns {string} Complete prompt ready for AI
 */
export function generateFullPrompt(presetId, midiText, isRobotMode) {
    const formatExplanation = getFormatExplanation(isRobotMode);
    const creativeTask = creativeTasks[presetId]?.task || 'Please continue the provided music.';

    return `${formatExplanation}
${creativeTask}

Here is the music data:
\`\`\`
${midiText}
\`\`\``;
}

export const promptPresets = Object.entries(creativeTasks).map(([id, { title, description }]) => ({ id, title, description }));