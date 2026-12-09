import { cn } from "@shared/lib/style";
import { AuthorWithDate } from "@shared/ui/author-with-date";
import { Card } from "@shared/ui/card";

interface StyleCardProps {
  className?: string;
  imageClassName?: string;
  textColor?: string;
  author: string;
  date: string;
  category: string;
  title: string;
  subTitle: string;
  imageUrl: string;
}

export default function StyleCard({
  className,
  imageClassName,
  textColor = "black",
  author,
  date,
  category,
  title,
  subTitle,
  imageUrl,
}: StyleCardProps) {
  return (
    <Card
      className={cn(
        "h-91.25 flex-1 justify-between gap-5",
        "max-sm:h-97.5 max-sm:w-full",
        className,
      )}
      contentWrapperClassName="gap-5"
      extraInfo={
        <AuthorWithDate author={author} date={date} textColor={textColor} />
      }
      image={
        <div
          className={cn(
            "h-50 max-sm:h-55.25 w-full bg-slate-300",
            imageClassName,
          )}
          style={{
            backgroundImage: `url(${imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      }
      subTitle={
        <p
          className={cn(
            "max-sm:text-body-4 line-clamp-2",
            textColor === "white" && "text-white",
          )}
        >
          {subTitle}
        </p>
      }
      title={
        <div
          className={cn(
            "min-h-13.5 line-clamp-2 flex flex-col gap-2.5",
            textColor === "white" && "text-white",
          )}
        >
          <span className="text-body-4 max-sm:text-body-5 block min-h-5">
            {category}
          </span>
          <h4
            className={cn(
              "text-body-1 h-13.5 line-clamp-2 font-semibold",
              "max-sm:text-body-2 max-sm:h-10.5",
            )}
          >
            {title}
          </h4>
        </div>
      }
    />
  );
}
