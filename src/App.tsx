import { framer, isTextNode } from "framer-plugin"
import { useState, useEffect, useRef } from "react"
import "./App.css"

// Main plugin component
export default function App() {
    const [selection, setSelection] = useState<any[]>([])
    const [newText, setNewText] = useState("")
    const [newImageUrl, setNewImageUrl] = useState("")
    const [contentType, setContentType] = useState<"text" | "image">("text")
    const [message, setMessage] = useState("")
    const [useFileUpload, setUseFileUpload] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Subscribe to selection changes
    useEffect(() => {
        return framer.subscribeToSelection((newSelection) => {
            setSelection(newSelection)
        })
    }, [])

    // Handle file selection
    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        // Validate file type
        if (!file.type.startsWith("image/")) {
            setMessage("Please select a valid image file")
            return
        }

        // Read file and convert to data URL
        const reader = new FileReader()
        reader.onload = (e) => {
            const result = e.target?.result as string
            setNewImageUrl(result)
            setMessage("Image loaded from computer")
        }
        reader.onerror = () => {
            setMessage("Error reading file")
        }
        reader.readAsDataURL(file)
    }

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
                setNewText("")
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
                setNewImageUrl("")
                setUseFileUpload(false)
                if (fileInputRef.current) {
                    fileInputRef.current.value = ""
                }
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
                    <label>Image Source</label>

                    {!useFileUpload ? (
                        <>
                            <input
                                type="text"
                                value={newImageUrl}
                                onChange={(e) => setNewImageUrl(e.target.value)}
                                placeholder="https://example.com/image.jpg"
                            />
                            <button
                                className="file-upload-button"
                                onClick={() => setUseFileUpload(!useFileUpload)}
                            >
                                Or Upload from Computer
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="file-upload-area">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    style={{ display: "none" }}
                                />
                                <button
                                    className="file-upload-button"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    📁 Choose Image File
                                </button>
                                {newImageUrl && (
                                    <p className="file-loaded">
                                        ✓ Image loaded successfully
                                    </p>
                                )}
                            </div>
                            <button
                                className="toggle-upload-button"
                                onClick={() => {
                                    setUseFileUpload(false)
                                    setNewImageUrl("")
                                }}
                            >
                                Use URL instead
                            </button>
                        </>
                    )}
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
