import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CreateEventPage({ params }: { params: Promise<{ slug: string }> }) {
    await params;

    return (
        <div className="flex flex-1 flex-col gap-6 p-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">Create Event</h1>
                <p className="text-muted-foreground">
                    Set up a new event with ticketing and venue details
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Event Details</CardTitle>
                    <CardDescription>Placeholder for event creation form</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <p className="text-sm text-muted-foreground">
                            Event creation form coming soon...
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
