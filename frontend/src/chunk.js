// splitting a note into chunks
// first at headings then long sections at paragraphs 

export function chunkNote(text, maxChars = 1500) {
    const chunks = []

    //cut right b4 every line starting with #, ##, or ###
    const sections = text.split(/^(?=#{1,3} )/m)

    for (const section of sections) {
        const match = section.match(/^#{1,3} (.*)/)
        const heading = match ? match[1].trim() : ''
        const body = match ? section.slice(match[0].length) : section 

        // pack paragraphs together till chunks get too big

        let curr = ''
        for (const paragraph of body.split(/\n\s*\n/)) {
            const full = paragraph.trim()
            if (!full) continue 

            //cut the oversized paragraphs into maxchars pieces
            for (let i = 0; i < full.length; i += maxChars) {
                const p = full.slice(i, i + maxChars)

                if (curr && curr.length + p.length > maxChars) {
                    chunks.push({ heading, text: curr })
                    curr = ''
                }
                curr = curr ? `${curr}\n\n${p}` : p 
            }
        }

        if (curr) chunks.push({ heading, text: curr })
    }

    return chunks 
}