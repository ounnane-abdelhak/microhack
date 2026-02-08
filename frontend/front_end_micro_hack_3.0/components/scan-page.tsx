"use client"

import { useState, useEffect, useRef } from "react"
import { useI18n } from "@/lib/i18n"
import { scanQr } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { QrCode, Search, CheckCircle2, XCircle, AlertTriangle, Truck, User, Calendar } from "lucide-react"
import { BrowserMultiFormatReader } from "@zxing/browser"

export function ScanPage() {
    const { t, lang } = useI18n()
    const [scanning, setScanning] = useState(true)
    const [hasCameraSupport, setHasCameraSupport] = useState<boolean | null>(null)
    const [manualToken, setManualToken] = useState("")
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<{
        valid: boolean
        message: string
        booking?: any
    } | null>(null)
    const [error, setError] = useState("")

    const videoRef = useRef<HTMLVideoElement>(null)
    const readerRef = useRef<BrowserMultiFormatReader | null>(null)

    useEffect(() => {
        // Only run on client-side
        if (typeof window === "undefined") return

        // Check for camera support
        if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
            setHasCameraSupport(false)
            setScanning(false)
            return
        }

        setHasCameraSupport(true)

        let controls: any = null

        if (scanning && !result) {
            readerRef.current = new BrowserMultiFormatReader()

            const startScanning = async () => {
                try {
                    controls = await readerRef.current?.decodeFromVideoDevice(
                        undefined, // undefined = default camera
                        videoRef.current!,
                        (res, err) => {
                            if (res) {
                                const text = res.getText()
                                if (text) {
                                    controls?.stop()
                                    setScanning(false)
                                    processToken(text)
                                }
                            }
                        }
                    )
                } catch (err) {
                    console.error("Scanner error:", err)
                    setError("Failed to start camera. Please ensure permissions are granted.")
                }
            }

            startScanning()
        }

        return () => {
            if (controls) {
                controls.stop()
            }
        }
    }, [scanning, result])

    const processToken = async (token: string) => {
        setLoading(true)
        setError("")
        try {
            const res = await scanQr(token)
            setResult(res)
        } catch (err: any) {
            setError(err?.message || "Invalid QR Code")
            setResult({ valid: false, message: err?.message || "Error processing QR" })
        } finally {
            setLoading(false)
        }
    }

    const handleManualSubmit = async () => {
        if (!manualToken) return
        setScanning(false)
        await processToken(manualToken)
    }

    const resetScan = () => {
        setResult(null)
        setManualToken("")
        setError("")
        setScanning(true)
    }

    return (
        <div className="flex flex-col gap-4 p-4 h-full">
            <h2 className="text-xl font-bold flex items-center gap-2">
                <QrCode className="h-6 w-6" />
                {lang === "ar" ? "مسح الرمز" : "Scanner QR"}
            </h2>

            {!result && (
                <div className="flex flex-col gap-4 flex-1">
                    {/* Scanner View */}
                    <div className="relative aspect-square bg-black rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
                        {hasCameraSupport === false ? (
                            <div className="p-6 text-center text-white flex flex-col items-center gap-3">
                                <AlertTriangle className="h-10 w-10 text-yellow-500" />
                                <p className="text-sm font-medium">
                                    {lang === "ar"
                                        ? "الكاميرا غير مدعومة في هذه البيئة. يرجى استخدام HTTPS."
                                        : "La caméra n'est pas supportée dans cet environnement. Veuillez utiliser HTTPS."}
                                </p>
                            </div>
                        ) : scanning ? (
                            <video
                                ref={videoRef}
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                        ) : (
                            <div className="text-white text-center p-4">
                                <p>{loading ? "Processing..." : "Camera Paused"}</p>
                            </div>
                        )}

                        {/* Overlay - only show if scanning */}
                        {scanning && hasCameraSupport !== false && (
                            <div className="absolute inset-0 border-2 border-white/30 rounded-xl pointer-events-none">
                                <div className="absolute inset-[15%] border-2 border-primary/80 rounded-lg animate-pulse"></div>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2 my-2">
                        <div className="h-px bg-border flex-1"></div>
                        <span className="text-xs text-muted-foreground uppercase">Or enter manually</span>
                        <div className="h-px bg-border flex-1"></div>
                    </div>

                    {/* Manual Entry */}
                    <div className="flex gap-2">
                        <Input
                            placeholder={lang === "ar" ? "أدخل الرمز يدويا" : "Entrer le code manuellement"}
                            value={manualToken}
                            onChange={(e) => setManualToken(e.target.value)}
                            className="flex-1"
                        />
                        <Button onClick={handleManualSubmit} disabled={!manualToken || loading}>
                            <Search className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}

            {/* Result View */}
            {result && (
                <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4">
                    <Card className={result.valid ? "border-green-500/50 bg-green-500/10" : "border-red-500/50 bg-red-500/10"}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                {result.valid ? (
                                    <>
                                        <CheckCircle2 className="h-6 w-6 text-green-600" />
                                        <span className="text-green-700">{lang === "ar" ? "حجز صالح" : "Réservation Valide"}</span>
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="h-6 w-6 text-red-600" />
                                        <span className="text-red-700">{lang === "ar" ? "غير صالح" : "Invalide"}</span>
                                    </>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm font-medium mb-2">{result.message}</p>
                            {result.booking && (
                                <div className="flex flex-col gap-2 mt-4 bg-background/50 p-3 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-muted-foreground">Booking Ref</span>
                                        <span className="font-mono font-bold">{result.booking.bookingReference}</span>
                                    </div>
                                    <div className="h-px bg-border/50"></div>
                                    <div className="flex items-center gap-2">
                                        <Truck className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">{result.booking.truckPlate}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">{result.booking.driverName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            {new Date(result.booking.slotStart).toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Button onClick={resetScan} className="w-full" size="lg">
                        {lang === "ar" ? "مسح جديد" : "Scanner à nouveau"}
                    </Button>
                </div>
            )}
        </div>
    )
}
