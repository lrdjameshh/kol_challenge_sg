import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Terms() {
  return (
    <div className="min-h-screen bg-hungryhub-beige">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="shadow-lg">
          <CardHeader className="text-center border-b">
            <CardTitle className="text-3xl font-bold text-hungryhub-dark">
              Terms & Conditions – HungryHub SG Challenge (October 2025)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">1. Organizer</h2>
              <p className="text-gray-700">This competition is organized by HungryHub Pte. Ltd., Singapore.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">2. Eligibility</h2>
              <div className="space-y-2 text-gray-700">
                <p>Open to individuals aged 18 years and above, residing in Singapore.</p>
                <p>Participants must have a public TikTok or Instagram account.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">3. Competition Period</h2>
              <div className="space-y-2 text-gray-700">
                <p><strong>Start:</strong> 6 October 2025, 00:00 (SGT)</p>
                <p><strong>End:</strong> 31 October 2025, 23:59 (SGT)</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">4. How to Enter</h2>
              <div className="space-y-2 text-gray-700">
                <p>Post original or reposted content on TikTok or Instagram Reels during the competition period.</p>
                <p>Content must feature a HungryHub partner restaurant, whether visited independently or through a HungryHub booking.</p>
                <p>You must be the rightful owner of any content submitted to the competition. Submitting content that you do not own will result in immediate     disqualification.</p>

                <p><strong>Each entry must include:</strong></p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li><strong>Hashtag:</strong> #HungryHubSG</li>
                  <li><strong>Tag:</strong> @hungryhub_sg</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">5. Leaderboard & Counting</h2>
              <div className="space-y-2 text-gray-700">
                <p>Participants may submit unlimited posts.</p>
                <p>Only the Top 3 posts by views per participant will be counted.</p>
                <p>Leaderboard rankings are based on total views across these Top 3 posts.</p>
                <p>In the event of a tie, the participant with the higher total engagements (likes + comments + shares + saves) will be ranked higher.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">6. Prizes</h2>
              <div className="space-y-3 text-gray-700">
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <p className="font-semibold">🥇 1st Place: 3-day, all-expenses-paid trip to Thailand (economy flights, 5★ hotel, meals via HungryHub vouchers, subject to blackout dates).</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="font-semibold">🥈 2nd Place: SGD $300 HungryHub gift card.</p>
                </div>
                <p className="italic">Prizes are non-transferable and non-exchangeable.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">7. Content Rights</h2>
              <p className="text-gray-700">By participating, entrants grant HungryHub the right to repost, share, and use their content for marketing and promotional purposes, with credit given to the creator.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">8. Disqualification</h2>
              <div className="space-y-2 text-gray-700">
                <p>HungryHub reserves the right to disqualify any participant who:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Uses fake or purchased engagement,</li>
                  <li>Posts inappropriate, offensive, or plagiarized content,</li>
                  <li>Violates TikTok or Instagram community guidelines.</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">9. Winner Announcement</h2>
              <div className="space-y-2 text-gray-700">
                <p>Winners will be announced on HungryHub SG social media and contacted directly by 16 November 2025.</p>
                <p>Winners must respond within 15 days to confirm their prize; otherwise, it may be forfeited.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">10. Liability</h2>
              <div className="space-y-2 text-gray-700">
                <p>HungryHub is not responsible for technical errors, platform malfunctions, or missed entries due to privacy settings.</p>
                <p>HungryHub reserves the right to modify, suspend, or cancel the competition, or reassign prizes at its sole discretion.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-hungryhub-dark mb-3">11. Governing Law</h2>
              <p className="text-gray-700">This competition shall be governed by and construed under the laws of Singapore.</p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}