import Image from "next/image";
import { WORK_LOGOS } from "@/lib/home/constants";

export function WorkLogo({ slug }: { slug: string }) {
    const logo = WORK_LOGOS[slug];

    if (!logo) {
        return (
            <span
                aria-hidden
                className="bg-secondary mb-4 block size-11 rounded-full"
            />
        );
    }

    return (
        <span
            aria-hidden
            className="bg-logo-plate mb-4 grid size-11 place-items-center overflow-hidden rounded-full"
        >
            <Image
                src={logo}
                alt=""
                width={22}
                height={22}
                draggable={false}
                className="size-1/2 object-contain"
            />
        </span>
    );
}
