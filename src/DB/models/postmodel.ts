import mongoose, { Types } from "mongoose";
import { AllowEnum, AvailabilityEnum } from "../../common/enums";
export interface IPost {
     content: string,
     attachments: string[],
     folderId: string,
     createdBy: Types.ObjectId,
     tags?: Types.ObjectId[],
     likes?: Types.ObjectId[],
     allowComment?: AllowEnum,
     availability?: AvailabilityEnum
}
  const PostScheme = new mongoose.Schema<IPost>({
     content: { type: String, trim: true, required: true },
     attachments: [String],
     folderId: { type: String, trim: true, required: true },
     createdBy: { type: Types.ObjectId, ref: "User", required: true },
     tags: [{ type: Types.ObjectId, ref: "User" }],
     likes: [{ type: Types.ObjectId, ref: "User" }],
     allowComment: { type: String, enum: AllowEnum, default: AllowEnum.allow },
     availability: { type: String, enum: AvailabilityEnum, default: AvailabilityEnum.public }
}, 
{
    timestamps: true,
    strictQuery: true
})

    createPost =successResponse(

         async (req: Request, res: Response, next: NextFunction) => {
         const { content, allowComment, availability, tags } = req.body
         let fcmTokens: string[] = []
         let mentions: Types.ObjectId[] = []

         if (tags?.length) {
              const users = await this._userRepo.find({
                 filter: { _id: { $in: tags }}
            })

             if (users.length != tags.length) {
                throw new AppError("some of id tags not exist")
             }

               for (const user of users) {
                 if (user._id.toString() == req.user._id.toString()) throw new AppError("you can not tag to your self")
                    const tokens = await redisService.getFCMs(user._id)
                    fcmTokens.push(..tokens)
                    mentions.push(user._id)
            }
        }
            const folderId = randomUUID()
            let keys: string[] = []
            console.log(req.files);

         if (req.files?.length) {
                keys = await this.s3Service.uploadFiles({
                     files: req.files as Express.Multer.File[],
                     path: `users/${req.user._id}/posts/${folderId}`,
            }) as string[]
        }

        const post = await this._postRepo.create({
              content,
             allowComment,
             availability,
             tags: mentions,
             createdBy: req.user._id,
             folderId,
             attachments: keys
        });

        if (!post) {
            await this.s3Service.deleteFiles(keys)
            throw new AppError("fail to create post")
        }

        if (fcmTokens?.length) {
            await notificationService.sendNotifications({
                tokens: fcmTokens
               
            })
        }
       
    }
)