import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Heart, Coffee, Gift, Sparkles, Check } from "lucide-react";
import { motion } from "framer-motion";

const donationAmounts = [
  { value: 5, label: "$5", icon: Coffee, description: "Buy us a coffee" },
  { value: 10, label: "$10", icon: Heart, description: "Show your love" },
  { value: 25, label: "$25", icon: Gift, description: "Make a difference" },
  { value: 50, label: "$50", icon: Sparkles, description: "Champion supporter" },
];

const Donate = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(10);
  const [customAmount, setCustomAmount] = useState("");
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [processing, setProcessing] = useState(false);

  const finalAmount = customAmount ? parseFloat(customAmount) : selectedAmount;

  const handleDonate = async () => {
    if (!finalAmount || finalAmount < 1) {
      toast({
        title: "Invalid amount",
        description: "Please select or enter a donation amount",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);

    // For now, show a thank you message - Stripe integration can be added later
    toast({
      title: "Thank you for your support! 💜",
      description: "Donation functionality is coming soon. Your generosity means the world to us!",
    });

    setProcessing(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Heart className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Support Our Mission
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Salama is a passion project dedicated to making mental wellness accessible to everyone. 
              Your donation helps us keep the lights on and continue building features that make a difference.
            </p>
          </div>

          {/* Impact Section */}
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4 text-center">Your donation helps us:</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  "Keep the platform free for everyone",
                  "Develop new wellness features",
                  "Maintain safe community spaces",
                  "Support mental health resources",
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Donation Form */}
          <Card>
            <CardHeader>
              <CardTitle>Make a Donation</CardTitle>
              <CardDescription>
                Choose an amount or enter your own. Every contribution matters!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Preset Amounts */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {donationAmounts.map((amount) => {
                  const Icon = amount.icon;
                  const isSelected = selectedAmount === amount.value && !customAmount;
                  return (
                    <button
                      key={amount.value}
                      onClick={() => {
                        setSelectedAmount(amount.value);
                        setCustomAmount("");
                      }}
                      className={`p-4 rounded-lg border-2 transition-all text-center ${
                        isSelected
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <Icon
                        className={`h-6 w-6 mx-auto mb-2 ${
                          isSelected ? "text-primary" : "text-muted-foreground"
                        }`}
                      />
                      <div className="font-semibold">{amount.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {amount.description}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Amount */}
              <div className="space-y-2">
                <Label htmlFor="custom">Or enter a custom amount</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="custom"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Enter amount"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setSelectedAmount(null);
                    }}
                    className="pl-8"
                  />
                </div>
              </div>

              {/* Message */}
              <div className="space-y-2">
                <Label htmlFor="message">Leave a message (optional)</Label>
                <Textarea
                  id="message"
                  placeholder="Share why you're supporting us..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={500}
                />
              </div>

              {/* Anonymous Toggle */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="anonymous">Donate anonymously</Label>
                  <p className="text-xs text-muted-foreground">
                    Your name won't be displayed publicly
                  </p>
                </div>
                <Switch
                  id="anonymous"
                  checked={isAnonymous}
                  onCheckedChange={setIsAnonymous}
                />
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleDonate}
                disabled={processing || !finalAmount}
                className="w-full"
                size="lg"
              >
                {processing ? (
                  "Processing..."
                ) : (
                  <>
                    <Heart className="h-4 w-4 mr-2" />
                    Donate {finalAmount ? `$${finalAmount}` : ""}
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Payments are processed securely. Thank you for your generosity! 💜
              </p>
            </CardContent>
          </Card>

          {/* Thank You Note */}
          <div className="text-center mt-8 p-6 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">
              "Every act of kindness creates a ripple effect. Thank you for being part of our community."
            </p>
            <p className="text-sm font-medium mt-2">— The Salama Team</p>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Donate;
