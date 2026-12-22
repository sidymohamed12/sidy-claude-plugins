// Détourage de Sidy avec le framework Vision d'Apple (aucun modèle à télécharger).
// Usage : detoure <video.mp4> <sortie_masque.raw>
// Écrit les masques bruts (8 bits, une image par trame) et affiche « W H N » (taille du masque, nombre d'images).
import AVFoundation
import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count == 3 else { print("usage: detoure <video> <sortie.raw>"); exit(1) }
let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
let reader = try AVAssetReader(asset: asset)
let track = try await asset.loadTracks(withMediaType: .video)[0]
let output = AVAssetReaderTrackOutput(track: track, outputSettings: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
])
reader.add(output)
reader.startReading()

FileManager.default.createFile(atPath: args[2], contents: nil)
let out = try FileHandle(forWritingTo: URL(fileURLWithPath: args[2]))
let request = VNGeneratePersonSegmentationRequest()
request.qualityLevel = .accurate
request.outputPixelFormat = kCVPixelFormatType_OneComponent8
let sequence = VNSequenceRequestHandler()  // garde l'état entre les images : masque plus stable
var w = 0, h = 0, n = 0
while let sample = output.copyNextSampleBuffer() {
    guard let pb = CMSampleBufferGetImageBuffer(sample) else { continue }
    try sequence.perform([request], on: pb)
    guard let mask = request.results?.first?.pixelBuffer else { continue }
    CVPixelBufferLockBaseAddress(mask, .readOnly)
    w = CVPixelBufferGetWidth(mask); h = CVPixelBufferGetHeight(mask)
    let stride = CVPixelBufferGetBytesPerRow(mask)
    let base = CVPixelBufferGetBaseAddress(mask)!.assumingMemoryBound(to: UInt8.self)
    var data = Data(capacity: w * h)
    for y in 0..<h { data.append(base + y * stride, count: w) }
    CVPixelBufferUnlockBaseAddress(mask, .readOnly)
    out.write(data)
    n += 1
}
try out.close()
print("\(w) \(h) \(n)")
