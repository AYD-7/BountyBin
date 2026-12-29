import { db } from "./dbConfig";
import { Users, Notifications, Transactions, Reports, Rewards } from "./schema";
import { eq, sql, and, or, desc } from "drizzle-orm";

// auth flow functions
export const createUser = async (email: string, name: string,) => {
    try {
        const [user] = await db.insert(Users).values({email, name}).returning().execute();
        return user;

    } catch (error) {
        if (error instanceof Error) {
            console.error("Error creating user:", error.message)
        } else {
            console.error("Error creating user:", error); 
        };

        return null;
    };
};

export const getUserByEmail = async (email: string) => {
    try {
        const [user] = await db.select().from(Users).where(eq(Users.email, email));
        return user;
    } catch (error) {
        if (error instanceof Error) {
            console.error("Error fetching user by email:", error.message);
            
        } else {
            console.error("Error fetching user by email:", error);
            
        };
        return null
    };
};

// details
export const getUnreadNotifications = async (userId: number) => {
    try {
        await db.select().from(Notifications).where(and(eq(Notifications.userId, userId), eq(Notifications.isRead, false))).execute();
    } catch (error) {
        if (error instanceof Error) {
            console.error("Error fetching user by email:", error.message);
            
        } else {
            console.error("Error fetching user by email:", error);
            
        };
        return null
    }

};

export const getUserBalance = async (userId: number): Promise<number> => {
    const transactions = await getRewardTransactions(userId) || [];

    // guard clause
    if (!transactions) return 0;

    const balance = transactions.reduce((acc: number, transaction: any) => {
        return transaction.type.startsWith("earned") ? acc + transaction.amount : acc - transaction.amount; 
    }, 0); 

    return Math.max(balance, 0);
   
};

export const getRewardTransactions = async (userId: number) => {
    try {
        const transactions = await db.select({
            id: Transactions.id,
            type: Transactions.type,
            amount: Transactions.amount,
            description: Transactions.description,
            date: Transactions.date,
        }).from(Transactions).where(eq(Transactions.userId, userId)).orderBy(desc(Transactions.date)).limit(10).execute();

        const formattedTransactions = transactions.map(t => ({
            ...t,
            date: t.date.toISOString().split("T")[0], // formats date to YYYY-MM-DD
        }));

        return formattedTransactions;
        
    } catch (error) {
        if (error instanceof Error) {
            console.error("Error fetching reward transactions", error.message);
            
        } else {
            console.error("Error fetching reward transactions", error);
            
        };
        return null;
    };

};

export const markNotificationAsRead = async (notificationId: number) => {
    try {
      await db.update(Notifications).set({isRead: true}).where(eq(Notifications.id, notificationId)).execute();  
    } catch (error) {
        console.error("Error marking marking notification as read:", error);
        
    }
};


export const updateRewardPoints = async (userId: number, pointsToAdd: number) => {
    try {
        const [updateReward] = await db.update(Rewards).set({
            points: sql`${Rewards.points} + ${pointsToAdd}`,
        }).where(eq(Rewards.userId, userId)).returning().execute();

        return updateReward;

    } catch (error) {
        if (error instanceof Error) {
            console.error("Error updating reward points:", error.message);
            
        } else {
            console.error("Error updating reward points:", error);
            
        };

        return null;
    };
};

export const createTransaction = async (userId: number, type: "earned_report" | "earned_reward" | "redeemed", amount: number, description: string) => {
    try {
        const [transaction] = await db.insert(Transactions).values({
            userId,
            type,
            amount,
            description
        }).returning().execute();
    } catch (error) {
        if (error instanceof Error) {
            console.error("Error creating report:", error.message);
            
        } else {
            console.error("Error creating report:", error);
            
        };
    };
};

export const createNotification = async (userId: number, message: string, type: string) => {
    try {
        const [notification] = await db.insert(Notifications).values({
            userId,
            message,
            type,
        }).returning().execute();

        return notification;
    } catch (error) {
         if (error instanceof Error) {
            console.error("Error creating notification:", error.message);
            
        } else {
            console.error("Error creating notification:", error);
            
        };
    }
};

// reports logic
export const createReport = async (
    userId: number, 
    location: string, 
    wasteType: string,
    amount: string,
    imageUrl?: string,
    verificationResult?: any, 
) => {
    try {
        const [report] = await db.insert(Reports).values({
            userId,
            location,
            wasteType,
            amount,
            imageUrl,
            verificationResult,
            status: "pending",
        }).returning().execute();

        const pointsEarned = 10;

        // update rewards points
        await updateRewardPoints(userId, pointsEarned);

        // create transactions
        await createTransaction(userId, "earned_report", pointsEarned, "Points earned for reporting waste");

        // create notification
        await createNotification(
            userId,
            `You have earned ${pointsEarned} points for reporting waste!`, 
            "reward"
        );

        return report;

    } catch (error) {
        if (error instanceof Error) {
            console.error("Error creating report:", error.message);
            
        } else {
            console.error("Error creating report:", error);
            
        };

        return null;
    };
};

export const getRecentReports = async (limit: number = 10) => {
    try {
        const reports = await db
            .select()
            .from(Reports)
            .orderBy(desc(Reports.createdAt))
            .limit(limit)
            .execute();
            
        return reports;
    } catch (e) {
        if (e instanceof Error) {

            console.error("Error getting recent reports:", e.message);
        } else {
            console.error("Error getting recent reports:", e);
        }

        return [];
        
    }
}