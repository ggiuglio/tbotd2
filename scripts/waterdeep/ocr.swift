// Reads the text in pictures with the macOS Vision framework: swift scripts/waterdeep/ocr.swift a.png b.png ...
// Prints one JSON line per picture: its path and each piece of text found, with how sure Vision is and its
// corners in pixels of the picture (from the top left). Used by labels.py
import AppKit
import Foundation
import Vision

for path in CommandLine.arguments.dropFirst() {
	guard let image = NSImage(contentsOfFile: path),
		let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil)
	else {
		FileHandle.standardError.write("Cannot read \(path)\n".data(using: .utf8)!)
		continue
	}
	let width = Double(cg.width)
	let height = Double(cg.height)
	let request = VNRecognizeTextRequest()
	request.recognitionLevel = .accurate
	request.usesLanguageCorrection = false
	request.minimumTextHeight = 0.008
	try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([request])
	var found: [[String: Any]] = []
	for observation in request.results ?? [] {
		guard let best = observation.topCandidates(1).first else { continue }
		let corner = { (p: CGPoint) -> [Double] in [p.x * width, (1 - p.y) * height] }
		found.append([
			"text": best.string,
			"confidence": best.confidence,
			"corners": [
				corner(observation.topLeft), corner(observation.topRight),
				corner(observation.bottomRight), corner(observation.bottomLeft),
			],
		])
	}
	let line: [String: Any] = ["path": path, "found": found]
	let data = try! JSONSerialization.data(withJSONObject: line)
	print(String(data: data, encoding: .utf8)!)
}
