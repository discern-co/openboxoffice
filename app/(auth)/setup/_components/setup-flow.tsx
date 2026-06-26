import { AuthCard } from "@/components/auth";
import { StepCreate } from "./step-create";

export function SetupFlow() {
    return (
        <AuthCard
            title={"Set up your organization"}
            description={"You'll be able to invite other users later."}
            className="max-w-[430px]"
        >
            <StepCreate />
        </AuthCard>
    );
}
