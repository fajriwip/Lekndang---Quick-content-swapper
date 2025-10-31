import { framer, isTextNode } from "framer-plugin"
import { useState, useEffect } from "react"
import "./App.css"

// Main plugin component
export default function App() {
    const [selection, setSelection] = useState<any[]>([])
    const [newText, setNewText] = useState("")
    const [newImageUrl, setNewImageUrl] = useState("")
    const [contentType, setContentType] = useState<"text" | "image">("text")
    const [message, setMessage] = useState("")

    // Subscribe to selection changes
    useEffect(() => {
        return framer.subscribeToSelection((newSelection) => {
            setSelection(newSelection)
        })
    }, [])

    // Handle content swap
    const handleSwap = async () => {
        if (selection.length === 0) {
            setMessage("Please select layers to swap content")
            return
        }

        try {
            if (contentType === "text" && newText) {
                // Swap text content - USE setText() METHOD
                let textLayersUpdated = 0
                for (const node of selection) {
                    if (isTextNode(node)) {
                        node.setText(newText)  // CORRECT METHOD
                        textLayersUpdated++
                    }
                }
                setMessage(`Text updated for ${textLayersUpdated} layer(s)`)
            } else if (contentType === "image" && newImageUrl) {
                // For images, use framer.setImage() with proper API
                let imagesUpdated = 0
                for (const node of selection) {
                    try {
                        // Select the node
                        await framer.setSelection([node.id])
                        // Set image on the selected node
                        await framer.setImage({
                            image: newImageUrl
                        })
                        imagesUpdated++
                    } catch (err) {
                        // Skip nodes that don't support images
                        console.log("Could not set image on this node")
                    }
                }
                // Restore original selection
                await framer.setSelection(selection.map(n => n.id))
                setMessage(`Image updated for ${imagesUpdated} layer(s)`)
            } else {
                setMessage("Please enter content to swap")
            }
        } catch (error: any) {
            setMessage("Error swapping content: " + error.message)
        }
    }

    return (
        <div className="plugin-container">
            <h2>Quick Content Swapper</h2>

            <div className="info">
                <p>Selected layers: {selection.length}</p>
            </div>

            <div className="content-type-selector">
                <button
                    className={contentType === "text" ? "active" : ""}
                    onClick={() => setContentType("text")}
                >
                    Text
                </button>
                <button
                    className={contentType === "image" ? "active" : ""}
                    onClick={() => setContentType("image")}
                >
                    Image
                </button>
            </div>

            {contentType === "text" ? (
                <div className="input-group">
                    <label>New Text Content</label>
                    <textarea
                        value={newText}
                        onChange={(e) => setNewText(e.target.value)}
                        placeholder="Enter text to replace..."
                        rows={4}
                    />
                </div>
            ) : (
                <div className="input-group">
                    <label>Image URL</label>
                    <input
                        type="text"
                        value={newImageUrl}
                        onChange={(e) => setNewImageUrl(e.target.value)}
                        placeholder="https://example.com/image.jpg"
                    />
                </div>
            )}

            <button
                className="swap-button"
                onClick={handleSwap}
                disabled={selection.length === 0}
            >
                Swap Content
            </button>

            {message && (
                <div className="message">{message}</div>
            )}
        </div>
    )
}
