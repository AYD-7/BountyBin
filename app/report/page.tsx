'use client';

import { useState, useEffect, useCallback} from "react";
import { 
    MapPin,
    Upload,
    CheckCircle,
    Loader
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { GoogleGenerativeAI } from "@google/generative-ai";

import { StandaloneSearchBox, useJsApiLoader,Libraries } from "@react-google-maps/api";

import { useRouter } from "next/navigation";

import { toast } from "react-hot-toast";
import { string } from "drizzle-orm/cockroach-core/index";
import { createReport, getRecentReports, getUserByEmail } from "@/utils/db/actions";
import Image from "next/image";

const geminiApiKey = process.env.GEMINI_API_KEY as any;
const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY as any;

// google map setup
const libraries: Libraries = ["places"];

const Page = () => {
    const [user, setUser] = useState("") as any;
    const router = useRouter();
    const [reports, setReports] = useState<Array<{
        id: number,
        location: string,
        wasteType: string,
        amount: string,
        createdAt: string,

    }>>([]);

    const [newReport, setNewReport] = useState({
        location: "",
        type: "",
        amount: "",

    });

    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState <string | null>(null);

    const [verificationStatus, setVerificationStatus] = 
        useState <"idle" | "verifying" | "success" | "failed">("idle");

    const [verificationResult, setVerificationResult] = useState<{
        wasteType: string,
        quantity: string,
        confidence: number,

    } | null>(null);

    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    const [searchBox, setSearchBox] = 
        useState<google.maps.places.SearchBox | null>(null);

    const { isLoaded } = useJsApiLoader({
        id: "google-map-script",
        googleMapsApiKey: googleMapsApiKey,
        libraries: libraries,
    });

    const onLoad = useCallback((ref: google.maps.places.SearchBox) => {
        setSearchBox(ref);
    }, []);

    const onPlaceChanged = () => {
        if (searchBox) {
            const places = searchBox.getPlaces();
            if (places && places.length > 0){
                const place = places[0];

                setNewReport(prev => ({
                    ...prev,
                    location: place.formatted_address || "",
                }));
            };
        };
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const {name, value} = e.target;
        setNewReport({...newReport, [name]: value});
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]){
            const selectedFile = e.target.files[0];
            setFile(selectedFile);

            const reader = new FileReader();

            reader.onload = (e) => {
                setPreview(e.target?.result as string);
            };

            reader.readAsDataURL(selectedFile);
        };
    };

    const readFileAsBase64 = (file: File): Promise<string> => {
        return new Promise ((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file)
        });
    };

    // checks waste photo, analyzes it and sends back a response from the genAI using JSON format
    const handleVerify = async () => {
        if (!file) return;

        setVerificationStatus("verifying");

        try {
            const genAI = new GoogleGenerativeAI(geminiApiKey);
            const model = genAI.getGenerativeModel({model: "gemini-1.5-flash"});
            const base64Data = await readFileAsBase64(file);
            
            const imageParts = [
                {
                    inlineData: {
                        data: base64Data.split(",")[1],
                        mimeType: file.type,
                    },
                },
            ];

            // refined prompt
            const prompt = `You are an expert in waste management and recycling. Analyze this image and provide:
                1. The type of waste (e.g., plastic, paper, glass, metal, organic).
                2. An estimate of the quantity or amount (in kg or litters).
                3. Your confidence level in this assessment (as a percentage).
                
            Respond in JSON format like this:
                {
                    "wasteType": "type of waste",
                    "quantity": "estimated quantity of waste",
                    "confidence": confidence level as a number between 0 and 1. 
                }
            `;

            const result = await model.generateContent([prompt, ...imageParts]);
            const response = await result.response;
            const text = response.text();

            try {
                const parsedResult = JSON.parse(text);

                if(parsedResult.wasteType && parsedResult.quantity && parsedResult.confidence){
                    setVerificationResult(parsedResult);
                    setVerificationStatus("success");

                    setNewReport({
                        ...newReport,
                        type: parsedResult.wasteType,
                        amount: parsedResult.quantity,
                        
                    });

                } else {
                    console.error("Invalid verification result:", parsedResult);
                    setVerificationStatus("failed");
                    
                }
            } catch (error) {
                if(error instanceof Error) {
                    console.error("Failed to parse JSON response:", error.message);
                    
                } else {
                    console.error("Failed to parse JSON response:", error);
                };
                setVerificationStatus("failed");
            };

        } catch (error) {
            if (error instanceof Error){
                console.error("Error verifying waste:", error.message);
                
            } else {
                console.error("Error verifying waste:", error);
                
            };
            setVerificationStatus("failed");

        }
    };

    // submission logic
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (verificationStatus !==  "success" || !user) {
            toast.error("Please verify the waste before submitting or log in!");
            return;
        };
        setIsSubmitting(true);

        try {
            const report = await createReport(
                user.id, 
                newReport.location,
                newReport.type, 
                newReport.amount, 
                preview || undefined,
                verificationResult ? JSON.stringify(verificationResult) : undefined,
            ) as any;

            const formattedReport = {
                id: report.id,
                location: report.location,
                wasteType: report.wasteType,
                amount: report.amount,
                createdAt: report.createdAt.toISOString.split("T")[0],

            };

            // updating states
            setReports([formattedReport, ...report]);
            setNewReport({location: "", type: "", amount: ""});

            setFile(null);
            setPreview(null);
            setVerificationStatus("idle");
            setVerificationResult(null);

            toast.success(`Report submitted successfully! You've earned points for reporting waste.`);
        } catch (error) {
            if(error instanceof Error) {
                console.error("Error submitting report:", error.message);
                
            } else {
                console.error("Error submitting report:", error);

            };

            toast.error("Failed to submit report. Please try again!");
        } finally {
            setIsSubmitting(false);

        };

    };
    useEffect(() => {
        const checkUser = async () => {
            const email = localStorage.getItem("userEmail");

            if (email) {
                const user = await getUserByEmail(email);
                setUser(user);

                const recentReports = await getRecentReports();
                const formattedRecentReports = recentReports?.map((report) => ({
                    ...report,
                    createdAt: report.createdAt.toISOString().split("T")[0],
                }));

                setReports(formattedRecentReports);
            } else {
                // toast.error("You need to log in! You will be redirected to the home page!")
                // setTimeout(() => {
                //     router.push("/");
                // }, 4200);
            };
        };

        checkUser(); 
    }, [router]);

    return (
        <div className="p-8 max-w-4xl mx-auto ">
            <h1 className="text-3xl font-semibold mb-6 text-gray-800 ">Report Waste</h1>

            {/* submit report */}
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-lg  mb--12">
                {/* upload */}
                <div className="mb-8">
                    <label htmlFor="waste-image" className="block text-lg font-medium text-gray-700 mb-2 ">
                        Upload Waste Image
                    </label>

                    <div className="mt-1 flex justify-center px-6 py-8 border-3 border-dotted rounded-md">
                        <div className="space-y-1 text-center">
                            <Upload className="mx-auto h-12 w-12 text-gray-400" />

                            <div className="flex text-sm text-gray-600">
                                <label htmlFor="waste-image" className="relative cursor-pointer bg-white rounded-md">
                                    <span className="text-green-600">Upload a file</span>
                                    <input 
                                        id="waste-image"
                                        name="waste-image"
                                        type="file" 
                                        className="sr-only"
                                        onChange={handleFileChange}
                                        accept="image/*"
                                    />
                                </label>
                                <p className="pl-1"> or drag and drop</p>
                            </div>
                            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                        </div>
                    </div>
                </div>

                {/* preview */}
                {preview && (
                    <div className="mt-4 mb-8">
                        <img src={preview} alt="Waste Preview" className="max-w-full h-auto rounded-xl shadow-md"  />
                    </div>
                )}

                {/* verify image */}
                <Button 
                    type="button"
                    onClick={handleVerify}
                    className={"mb-8 w-full bg-blue-600 hover:bg-blue-700 text-white py-4 text-lg rounded-md transition-colors duration-300"}
                    disabled={!file || verificationStatus === "verifying"}
                >
                    {verificationStatus === "verifying" ? (
                        <>
                            <Loader className="animate-spin -ml-1 mr-3 h-5 w-5 text-white " />
                            Verifying...
                        </>
                    ) : (
                        "Verify Waste"

                    )}
                </Button>

                {/* after verification */}
                {verificationStatus === "success" && verificationResult && (
                    <div className="bg-green-50 border-l-4 border-green-400 p-4 ">
                        <div className="flex items-center">
                            <CheckCircle className="h-6 w-6 text-green-400 mr-3" />

                            <div>
                                <h3 className="text-lg font-medium text-green-800">
                                    Verification Successful
                                </h3>

                                {/* results group */}
                                <div className="mt-2 text-sm text-green-700">
                                    <p><span className="font-medium">Waste Type:</span> {verificationResult.wasteType}</p>

                                    <p><span className="font-medium">Quantity:</span> {verificationResult.quantity}</p>

                                    <p><span className="font-medium">Confidence:</span>{" "}{(verificationResult.confidence * 100).toFixed(2)}%</p>
                                </div>
                            </div>

                        </div>
                    </div>
                )}

                {/* waste info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    {/* location */}
                    <div>
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                        {isLoaded ? (
                            <StandaloneSearchBox onLoad={onLoad} onPlacesChanged={onPlaceChanged}>
                                <input 
                                    type="text" 
                                    id="location"
                                    name="location"
                                    value={newReport.location}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-green-500"
                                    placeholder="Enter your waste location"
                                    minLength={3}
                                />
                            </StandaloneSearchBox>
                        ) : (
                            <input 
                                type="text" 
                                id="location"
                                name="location"
                                value={newReport.location}
                                onChange={handleInputChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-green-500"
                                placeholder="Enter your waste location"
                                minLength={3}
                            />
                        )}
                    </div>
                </div>

            </form>

        </div>
    )
};

export default Page;