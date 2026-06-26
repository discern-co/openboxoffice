import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function EventsPage({ params }: { params: Promise<{ slug: string }> }) {
    await params;

    return (
        <div className="flex flex-1 flex-col gap-6 p-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">Events</h1>
                <p className="text-muted-foreground">
                    Manage your events and ticketing
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Your Events</CardTitle>
                    <CardDescription>Events you have created and manage</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <p className="text-sm text-muted-foreground">
                            No events yet. Create your first event to get started.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
