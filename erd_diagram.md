# Entity Relationship Diagram (ERD) - Mermaid Code

Copy and paste the code block below into the [Mermaid Live Editor](https://mermaid.live/) or any Markdown viewer supporting Mermaid to view and export the database design diagram.

```mermaid
erDiagram
    User ||--o{ Booking : places
    User ||--o{ Itinerary : creates
    User ||--o{ Review : writes
    User ||--o{ BlogPost : authors
    User ||--o{ ChatMessage : posts
    User ||--o{ ChatReply : posts
    Destination ||--o{ Tour : offers
    Destination ||--o{ Review : receives
    Destination ||--o{ TravelAlert : has
    ChatMessage ||--o{ ChatReply : contains

    User {
        ObjectId id PK
        string name
        string email
        string passwordHash
        string role "user or admin"
        string profilePicture
        string preferences "array of strings"
        boolean emailAlerts
        string phone
        string countryCode
        string birthday
        string address
        string nationality
        date createdAt
    }

    Booking {
        ObjectId id PK
        ObjectId user FK "Ref User"
        string tourId
        string tourTitle
        string date
        string time
        int guests
        float totalCost
        string bookingCode "Unique Code"
        string status "confirmed, pending, or cancelled"
        date bookedAt
    }

    Itinerary {
        ObjectId id PK
        ObjectId user FK "Ref User"
        int day
        string type "destination, accommodation, activity, or transport"
        string name
        string details
        string time
        date createdAt
    }

    Destination {
        ObjectId id PK
        string customId "UK - e.g., sigiriya"
        string name
        string nameSi
        string nameTa
        string region
        string regionSi
        string regionTa
        string budget "budget, midRange, or luxury"
        string category "historical, nature, beach, or adventure"
        string image
        string description
        string descriptionSi
        string descriptionTa
        string highlights "array of strings"
        float priceMin
        float priceMax
        float latitude
        float longitude
    }

    Tour {
        ObjectId id PK
        string customId "UK - e.g., t1"
        string title
        string image
        string duration
        float pricePerPerson
        float rating
        int reviewsCount
        string description
        string availableTimes "array of strings"
        string destinationId FK "Ref Destination.id"
    }

    Review {
        ObjectId id PK
        string destinationId FK "Ref Destination.id"
        string author
        int rating
        string comment
        string date
        boolean verified
        ObjectId user FK "Ref User"
    }

    TravelAlert {
        ObjectId id PK
        string destinationId FK "Ref Destination.id or 'all'"
        string type "weather, road, or safety"
        string title
        string message
        string severity "info, warning, or danger"
        string date
    }

    BlogPost {
        ObjectId id PK
        string title
        string author
        string role
        string date
        string snippet
        string content
        string category
        int likes
        ObjectId user FK "Ref User"
    }

    ChatMessage {
        ObjectId id PK
        string author
        string role
        string avatar
        string message
        string timestamp
        string channel "general or qa"
        ObjectId user FK "Ref User"
    }

    ChatReply {
        string id PK "Random String"
        string author
        string role
        string avatar
        string message
        string timestamp
        ObjectId user FK "Ref User"
    }
```
