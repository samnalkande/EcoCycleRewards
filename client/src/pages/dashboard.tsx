import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Coins, Upload, TrendingUp, Package, Truck, History, LogOut, Leaf, Shield } from "lucide-react";
import type { EwasteSubmission, Pickup } from "@shared/schema";
import { Logo } from "@/components/Logo";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [itemType, setItemType] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedWeight, setEstimatedWeight] = useState("");

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [user, authLoading, toast]);

  // Fetch user's submissions
  const { data: submissions = [], isLoading: submissionsLoading } = useQuery<EwasteSubmission[]>({
    queryKey: ["/api/submissions"],
    enabled: !!user,
  });

  // Fetch user's pickups
  const { data: pickups = [], isLoading: pickupsLoading } = useQuery<Pickup[]>({
    queryKey: ["/api/pickups"],
    enabled: !!user,
  });

  // Calculate tokens from estimated weight
  const calculateTokens = (weight: number): number => {
    if (weight <= 5) return Math.floor(weight * 10);
    if (weight <= 20) return Math.floor(weight * 15);
    return Math.floor(weight * 25);
  };

  const potentialTokens = estimatedWeight ? calculateTokens(parseFloat(estimatedWeight) || 0) : 0;

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  // Submit e-waste mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("photos", file);
      });
      formData.append("itemType", itemType);
      formData.append("description", description);
      formData.append("estimatedWeight", estimatedWeight);

      const response = await apiRequest("POST", "/api/submissions", formData);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your e-waste submission has been received. Our team will review it shortly.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/submissions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      // Reset form
      setSelectedFiles([]);
      setItemType("");
      setDescription("");
      setEstimatedWeight("");
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to submit e-waste. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemType || !estimatedWeight || selectedFiles.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields and upload at least one photo.",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-chart-2 text-white";
      case "approved":
      case "in_transit":
        return "bg-blue-500 text-white";
      case "scheduled":
        return "bg-chart-3 text-white";
      case "pending":
        return "bg-chart-4 text-white";
      case "rejected":
      case "cancelled":
        return "bg-destructive text-white";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  const activePickup = pickups.find(
    (p) => p.status === "scheduled" || p.status === "in_transit"
  );

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Logo size="md" showText={true} />
          <div className="flex items-center gap-2">
            {user?.isAdmin && (
              <Link href="/admin">
                <Button variant="outline" size="sm" data-testid="button-admin-panel">
                  <Shield className="w-4 h-4 mr-2" />
                  Admin Panel
                </Button>
              </Link>
            )}
            <Button
              variant="ghost"
              onClick={() => window.location.href = "/api/logout"}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2" data-testid="text-welcome">
            Welcome back, {user.firstName || user.email}!
          </h2>
          <p className="text-muted-foreground">
            Track your e-waste submissions and earn tokens for recycling
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="hover-elevate" data-testid="card-stat-tokens">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Coins className="w-4 h-4" />
                Total Tokens
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold text-chart-3">
                {user.totalTokens || 0}
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate" data-testid="card-stat-submissions">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Package className="w-4 h-4" />
                Submissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold text-foreground">
                {submissions.length}
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate" data-testid="card-stat-pending">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold text-foreground">
                {submissions.filter((s) => s.status === "pending").length}
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate" data-testid="card-stat-pickups">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Truck className="w-4 h-4" />
                Active Pickups
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold text-foreground">
                {pickups.filter((p) => p.status === "scheduled" || p.status === "in_transit").length}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Upload E-Waste Form */}
            <Card data-testid="card-upload-form">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Upload className="w-6 h-6 text-primary" />
                  Submit E-Waste
                </CardTitle>
                <CardDescription>
                  Upload photos and details of your electronic waste for pickup
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Photo Upload */}
                  <div className="space-y-2">
                    <Label htmlFor="photos">Photos *</Label>
                    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
                      <Input
                        id="photos"
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                        data-testid="input-photos"
                      />
                      <label htmlFor="photos" className="cursor-pointer">
                        <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                        <p className="text-sm text-foreground font-medium mb-1">
                          Click to upload photos
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PNG, JPG up to 10MB each
                        </p>
                      </label>
                    </div>
                    {selectedFiles.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {selectedFiles.map((file, idx) => (
                          <Badge key={idx} variant="secondary" className="px-3 py-1">
                            {file.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Item Type */}
                  <div className="space-y-2">
                    <Label htmlFor="itemType">Item Type *</Label>
                    <Select value={itemType} onValueChange={setItemType}>
                      <SelectTrigger id="itemType" data-testid="select-item-type">
                        <SelectValue placeholder="Select item type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Mobile Phone">Mobile Phone</SelectItem>
                        <SelectItem value="Laptop">Laptop</SelectItem>
                        <SelectItem value="Desktop Computer">Desktop Computer</SelectItem>
                        <SelectItem value="Tablet">Tablet</SelectItem>
                        <SelectItem value="Television">Television</SelectItem>
                        <SelectItem value="Monitor">Monitor</SelectItem>
                        <SelectItem value="Printer">Printer</SelectItem>
                        <SelectItem value="Keyboard/Mouse">Keyboard/Mouse</SelectItem>
                        <SelectItem value="Cables/Accessories">Cables/Accessories</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe the condition, model, or any other details..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      data-testid="input-description"
                    />
                  </div>

                  {/* Estimated Weight */}
                  <div className="space-y-2">
                    <Label htmlFor="weight">Estimated Weight (kg) *</Label>
                    <Input
                      id="weight"
                      type="number"
                      step="0.1"
                      min="0.1"
                      placeholder="e.g., 2.5"
                      value={estimatedWeight}
                      onChange={(e) => setEstimatedWeight(e.target.value)}
                      data-testid="input-weight"
                    />
                    {estimatedWeight && (
                      <div className="flex items-center gap-2 text-sm">
                        <Coins className="w-4 h-4 text-chart-3" />
                        <span className="text-muted-foreground">
                          Potential tokens:{" "}
                          <span className="font-bold text-chart-3">{potentialTokens}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submitMutation.isPending}
                    data-testid="button-submit-ewaste"
                  >
                    {submitMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Submit E-Waste
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Submissions Grid */}
            <Card data-testid="card-submissions">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <History className="w-6 h-6" />
                  My Submissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {submissionsLoading ? (
                  <div className="text-center py-8">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-sm text-muted-foreground">Loading submissions...</p>
                  </div>
                ) : submissions.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">No submissions yet</p>
                    <p className="text-sm text-muted-foreground">
                      Upload your first e-waste item to get started!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {submissions.map((submission) => (
                      <Card
                        key={submission.id}
                        className="hover-elevate"
                        data-testid={`card-submission-${submission.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <h3 className="font-semibold text-foreground">
                              {submission.itemType}
                            </h3>
                            <Badge className={getStatusColor(submission.status)}>
                              {submission.status}
                            </Badge>
                          </div>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between text-muted-foreground">
                              <span>Weight:</span>
                              <span className="font-medium text-foreground">
                                {submission.actualWeight || submission.estimatedWeight} kg
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-muted-foreground">
                              <span>Tokens:</span>
                              <span className="font-bold text-chart-3">
                                {submission.tokensEarned}
                              </span>
                            </div>
                            <div className="text-xs text-muted-foreground pt-2 border-t border-border">
                              {new Date(submission.createdAt!).toLocaleDateString()}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Active Pickup Widget */}
            {activePickup ? (
              <Card className="border-2 border-primary/20" data-testid="card-active-pickup">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Truck className="w-5 h-5 text-primary" />
                    Active Pickup
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Badge className={getStatusColor(activePickup.status)}>
                      {activePickup.status === "in_transit" ? "In Transit" : "Scheduled"}
                    </Badge>
                  </div>
                  
                  {activePickup.scheduledDate && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Scheduled for:</span>
                      <p className="font-medium text-foreground">
                        {new Date(activePickup.scheduledDate).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {activePickup.driverName && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Driver:</span>
                      <p className="font-medium text-foreground">{activePickup.driverName}</p>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => window.location.href = `/tracking/${activePickup.id}`}
                    data-testid="button-track-pickup"
                  >
                    Track on Map
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card data-testid="card-no-active-pickup">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Truck className="w-5 h-5" />
                    Pickup Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-6">
                    <Truck className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">
                      No active pickups
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Collection History */}
            <Card data-testid="card-pickup-history">
              <CardHeader>
                <CardTitle className="text-lg">Pickup History</CardTitle>
              </CardHeader>
              <CardContent>
                {pickupsLoading ? (
                  <div className="text-center py-4">
                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                  </div>
                ) : pickups.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No pickups yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pickups.slice(0, 5).map((pickup) => (
                      <div
                        key={pickup.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                        data-testid={`pickup-history-${pickup.id}`}
                      >
                        <div className="flex-1">
                          <Badge className={`${getStatusColor(pickup.status)} mb-2`}>
                            {pickup.status}
                          </Badge>
                          <p className="text-xs text-muted-foreground">
                            {new Date(pickup.createdAt!).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
