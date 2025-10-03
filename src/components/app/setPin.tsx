
import { useEffect, useState } from "react"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../ui/input-otp"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { Button } from "../ui/button"
import { useMutation } from "@tanstack/react-query"
import axios from "axios";
import { toast } from "sonner"

export type SetPinProps = {
    accountId: string;
}
export default function SetPin(props: SetPinProps) {

    const mutation = useMutation({
        mutationFn: (pin: string) => {
            return axios.post(`/api/users/pin`, JSON.stringify({
                updatedPin: pin,
                accountId: props.accountId
            }))
        }
    })
    const [pin, setPin] = useState<string>("")

    useEffect(() => {
       if(mutation.isPending) {
           toast.info(`Setting Pin`)
       }
        if (mutation.isError) {
            toast.error(`Failed to set pin. Please try again`)
        }

        if (mutation.isSuccess) {
            toast.success(`Pin set, refreshing page.`)
            window.location.href = `/`
        }
    }, [mutation.isPending, mutation.isError, mutation.isSuccess])
    return <div className="w-full h-full flex items-center justify-center mt-[10rem] flex-col">
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
                <h1 className="font-bold text-xl">Please set your panel pin</h1>
                <p className="opacity-55">This pin will be used to access the parent panel.</p>
            </div>
            <form onSubmit={() => mutation.mutate(pin)} className="flex flex-col gap-[2rem] items-center justify-center my-[1rem]">
                <InputOTP
                    value={pin}
                    onChange={(value) => setPin(value)}
                    maxLength={4}
                    pattern={REGEXP_ONLY_DIGITS}>
                    <InputOTPGroup  >
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                    </InputOTPGroup>
                </InputOTP>
                <Button variant={"red"} type="submit" className="w-full font-bold">Set Pin</Button>
            </form>


        </div>
    </div>
}