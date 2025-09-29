    lssMvcApp.controllerProvider.register("AsnMatter", ['$scope', '$sce', 'commonLssService', '$http', '$window', '$route', '$templateCache', function ($scope, $sce, commonLssService, $http, $window, $route, $templateCache) {
    updateTokens();
    $scope.IsUploadButtonClicked = false;
        var formData = new FormData();
    $scope.files = [];
    $scope.arr = [];
    $scope.Document = false;
        $scope.isAssignClicked = false;
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Assign Matter");
        var params = commonLssService.getPopupParameters();
        $scope.nonPanelDivInd = params.nonPanelInd;
        //Initialising the URL, MatterId, and FirmId
        var url = window.location.hash;
        var Ids = url.substring(url.lastIndexOf('/') + 1);
        var _matterId = Ids.split(",")[0];
        var _firmId = Ids.split(",")[1];
        var empName = localStorageService.get("userProfileData").FirstName + " " + localStorageService.get("userProfileData").LastName;
        $scope.ShowOtherClaimant = false;
        $scope.BCCMail = "";

        var sLetterType = 1;
        var Lob_Cd;
        var Div_Id;
        var Div_LOB_id;

        var drMat;
        var drOcc;
        var drClaimant;
        $.ajax({
                url: getOccurrenceIdUsingMatterIdAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    matterId: _matterId
                },
                async: true,
                cache: false,
                success: function (result)
                {
                    _matOccId = result.toString().replace(/['"]+/g, '');

                    var oMatOccDs = $.ajax({
                        url: getmatterandOccuranceAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            matterId: _matterId,
                            matOccId: _matOccId
                        },
                        dataType: "json",
                        async: false,
                        cache: false
                    });

                    drMat = oMatOccDs.responseJSON["Mat"][0];
                    drOcc = oMatOccDs.responseJSON["Occ"][0];

                    Lob_Cd = drOcc.line_of_business_cd;
                    Div_Id = drMat.division_id;
                    var oEmpDetails = $.ajax({
                        url: getEmployeesDetailsAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            claim_handler_id: (drOcc.claim_handler_id == 'undefined' || drOcc.claim_handler_id == '' || drOcc.claim_handler_id == null) ? 0 : drOcc.claim_handler_id
                        },
                        dataType: "json",
                        async: false,
                        cache: false
                    });
                    //LSS-7676: Secondary Claim Rep Email ID required
                    var oAuxClaimRepDetails = $.ajax({
                        url: getEmployeesDetailsAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            claim_handler_id: (drOcc.claim_handler_id_sec == 'undefined' || drOcc.claim_handler_id_sec == '' || drOcc.claim_handler_id_sec == null) ? 0 : drOcc.claim_handler_id_sec
                        },
                        dataType: "json",
                        async: false,
                        cache: false
                    });
                    var oLeadAttorneyDetails = $.ajax({
                        url: getEmployeesDetailsAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            claim_handler_id: (drMat.responsible_attorney_id == 'undefined' || drMat.responsible_attorney_id == '' || drMat.responsible_attorney_id == null) ? 0 : drMat.responsible_attorney_id
                        },
                        dataType: "json",
                        async: false,
                        cache: false
                    });

                    var oRelationshipPartnerDetails = $.ajax({
                        url: getEmployeesDetailsAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            claim_handler_id: (drMat.RELATIONSHIP_PARTNER_ID == 'undefined' || drMat.RELATIONSHIP_PARTNER_ID == '' || drMat.RELATIONSHIP_PARTNER_ID == null) ? 0 : drMat.RELATIONSHIP_PARTNER_ID
                        },
                        dataType: "json",
                        async: false,
                        cache: false
                    });
                    
                    var ClaimantDt = $.ajax({
                        url: getMatterCacheItemsUsingAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            _matterId: _matterId,
                        },
                        dataType: "json",
                        async: false,
                    }).responseJSON["Table1"];

                    if ($scope.nonPanelDivInd && typeof params.audID != 'undefined') {
                         oAudData = $.ajax({
                            url: getAuditorAssignDlgDataAPI,
                            data: {
                                envId: localStorageService.get("userProfileData").EnvId,
                                auditorID: params.audID,
                                matterID: _matterId,
                                firmID: _firmId,
                                empID: localStorageService.get("userProfileData").EmployeeId
                            },
                            dataType: "json",
                            async: false,
                            cache: false
                        });

                        oAudData = oAudData.responseJSON;
                    }

                    var ClaimantDtLength = ClaimantDt.length;
                    var _primaryClaimantId;
                    for (i = 0; i < ClaimantDtLength; i++) {
                        if (ClaimantDt[i].primary_ind == "Y")
                            _primaryClaimantId = ClaimantDt[i].claimant_id
                    }

                    var oClaimant = $.ajax({
                        url: getClaimantAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            _primaryClaimantId: _primaryClaimantId,
                            _matterId: _matterId
                        },
                        dataType: "json",
                        async: false,
                        cache: false
                    });
                    var oMatterClaimant = $.ajax({
                        url: getMatterClaimantsAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            _matterId: _matterId
                        },
                        dataType: "json",
                        async: false,
                        cache: false
                    }).responseJSON["Table"];



                    if (drMat.added_by_cm_ind === "N") {
                        sLetterType = 2;
                    }
                    var firmId = 0;
                    if (drMat.firm_id != null)
                    { firmId = drMat.firm_id; }
                    var division_office_id = drMat.division_office_id;
                    oSdDs = $.ajax({
                        url: getAssignLetterVenueInfoAPI,
                        type: 'POST',
                        contentType: "application/json",
                        data: JSON.stringify({
                            envId: localStorageService.get("userProfileData").EnvId,
                            jurisdiction_type_cd: (drMat.jurisdiction_type_cd == 'undefined' || drMat.jurisdiction_type_cd == '' || drMat.jurisdiction_type_cd == null) ? "" : drMat.jurisdiction_type_cd,
                            district_id: (drMat.district_id == 'undefined' || drMat.district_id == '' || drMat.district_id == null) ? 0 : drMat.district_id,
                            county_id: (drMat.county_id == 'undefined' || drMat.county_id == '' || drMat.county_id == null) ? 0 : drMat.county_id,
                            sLetterType: sLetterType,
                            Lob_Cd: (Lob_Cd == 'undefined' || Lob_Cd == '' || Lob_Cd == null) ? "" : Lob_Cd,
                            Div_Id: (Div_Id == 'undefined' || Div_Id == '' || Div_Id == null) ? 0 : Div_Id,
                            Div_office_id: (division_office_id == 'undefined' || division_office_id == '' || division_office_id == null) ? 0 : division_office_id,
                            MatterId: _matterId
                        }),
                        dataType: "json",
                        async: false,
                        cache: false
                    });

                    // Matter Assignment Email text
                    $scope.jurisdiction_type_cd = (drMat.jurisdiction_type_cd == 'undefined' || drMat.jurisdiction_type_cd == '' || drMat.jurisdiction_type_cd == null) ? "" : drMat.jurisdiction_type_cd;
                    $scope.district_id = (drMat.district_id == 'undefined' || drMat.district_id == '' || drMat.district_id == null) ? 0 : drMat.district_id;
                    $scope.county_id = (drMat.county_id == 'undefined' || drMat.county_id == '' || drMat.county_id == null) ? 0 : drMat.county_id,
                    $scope.LetterType = sLetterType;
                    $scope.Lob_Cd = (Lob_Cd == 'undefined' || Lob_Cd == '' || Lob_Cd == null) ? "" : Lob_Cd;
                    $scope.Div_Id = (Div_Id == 'undefined' || Div_Id == '' || Div_Id == null) ? 0 : Div_Id;
                    $scope.Div_office_id = (division_office_id == 'undefined' || division_office_id == '' || division_office_id == null) ? 0 : division_office_id;

                    _url = oSdDs.responseJSON["Table3"][0].url;
                    var drOtherClaimant;
                    var dtDataElements;
                    var dtVerbiage;

                    if ($scope.nonPanelDivInd) {
                        $scope.ToMail = oAudData.Email_Address;

                        if (oEmpDetails.responseJSON.Table.length > 0) {
                            $scope.CCMail = oEmpDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                        }

                        if (oAuxClaimRepDetails.responseJSON.Table.length > 0 && localStorageService.get("SendEmailToSecondaryClaimRepInd") === 'true') {
                            if ($scope.CCMail != undefined) {
                                $scope.CCMail = $scope.CCMail + ';' + oAuxClaimRepDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                            }
                            else {
                                $scope.CCMail = oAuxClaimRepDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                            }
                        }

                        $scope.SubjectMail = $scope.MAMail.lblAsgnSub + drMat.matter_name;
                    }
                    else {
                        $scope.ToMail = drMat.contact_email_address;
                        //Start Matter CC
                        if (oSdDs.responseJSON["Table5"].length > 0) {
                            for (i = 0; i < oSdDs.responseJSON["Table5"].length; i++) {
                                if (oSdDs.responseJSON["Table5"][i].element_name != "NO CC") {
                                    if (oEmpDetails.responseJSON.Table.length > 0) {
                                        $scope.CCMail = oEmpDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                                    }

                                    if (oLeadAttorneyDetails.responseJSON.Table.length > 0 && oLeadAttorneyDetails.responseJSON.Table["0"].EMAIL_ADDRESS.length > 0) {
                                        if ($scope.CCMail != undefined) {
                                            if ($scope.CCMail.toUpperCase().indexOf(oLeadAttorneyDetails.responseJSON.Table["0"].EMAIL_ADDRESS.toUpperCase()) < 0)
                                                $scope.CCMail = $scope.CCMail == undefined ? oLeadAttorneyDetails.responseJSON.Table["0"].EMAIL_ADDRESS : $scope.CCMail + ';' + oLeadAttorneyDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                                        }
                                        else
                                            $scope.CCMail = oLeadAttorneyDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                                    }
                                }
                            }
                            //Relationship Partner Details for CC
                            if (oRelationshipPartnerDetails.responseJSON.Table.length > 0 && oRelationshipPartnerDetails.responseJSON.Table["0"].EMAIL_ADDRESS.length > 0) {
                                if ($scope.CCMail != undefined) {
                                    if ($scope.CCMail.toUpperCase().indexOf(oRelationshipPartnerDetails.responseJSON.Table["0"].EMAIL_ADDRESS.toUpperCase()) < 0)
                                        $scope.CCMail = $scope.CCMail == undefined ? oRelationshipPartnerDetails.responseJSON.Table["0"].EMAIL_ADDRESS : $scope.CCMail + ';' + oRelationshipPartnerDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                                }
                                else
                                    $scope.CCMail = oRelationshipPartnerDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                            }

                            if (oAuxClaimRepDetails.responseJSON.Table.length > 0 && localStorageService.get("SendEmailToSecondaryClaimRepInd") === 'true') {
                                if ($scope.CCMail != undefined) {
                                    $scope.CCMail = $scope.CCMail + ';' + oAuxClaimRepDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                                }
                                else {
                                    $scope.CCMail = oAuxClaimRepDetails.responseJSON.Table["0"].EMAIL_ADDRESS;
                                }
                            }
                        }
                        else {
                            $scope.CCMail = "";
                        }

                        var claimnumber =  (drOcc.claim_number == 'undefined' || drOcc.claim_number == '' || drOcc.claim_number == null) ? "" : drOcc.claim_number;
                        if (drMat.ASTERISK_CLAIM_NO_EMAIL_SUBJECT == 'Y')
                            $scope.SubjectMail = "*" + claimnumber + " " + $scope.MAMail.lblUgrMsg + drMat.matter_name;
                        else
                            $scope.SubjectMail = $scope.MAMail.lblUgrMsg + drMat.matter_name + $scope.MAMail.lblClmNo + claimnumber;
                    }
                    //End Matter CC

                    if (oSdDs.responseJSON["Table4"].length > 0) {
                        $scope.Header = oSdDs.responseJSON["Table4"][0].verbiage;
                    }
                    else {
                        $scope.Header = "";
                    }
                    $scope.ElementName = [];
                    $scope.ElementName1 = [];

                    $scope.ElementMailLetterName = [];
                    $scope.ElementMailLetterName1 = [];
                    $scope.ElementData = oSdDs.responseJSON["Table5"];
                    $scope.isFreeForm = true;
                    $scope.acc = {};
                    $scope.acc.addInfo = '';

                    if (!$scope.nonPanelDivInd) {
                        for (i = 0; i < $scope.ElementData.length; i++) {
                            var label = SetDynamicLabelText($scope.ElementData[i].element_name, $scope.ElementData[i].element_title);
                            if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "NO FREE FORM") {
                                $scope.isFreeForm = false;
                            }
                            if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "MATTER ID") {
                                $scope.MatterId = label + drMat.matter_id;
                                $scope.ElementName.push($scope.MatterId);
                                if (drMat.matter_id != "") {
                                    $scope.ElementMailLetterName.push($scope.MatterId)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "MATTER NAME") {
                                $scope.MatterName = label + drMat.matter_name;
                                $scope.ElementName.push($scope.MatterName);
                                if (drMat.matter_name != "" && drMat.matter_name != null) {
                                    $scope.ElementMailLetterName.push($scope.MatterName)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "CLAIM NUMBER") {
                                $scope.ClaimNumber = label + ((drOcc.claim_number == 'undefined' || drOcc.claim_number == '' || drOcc.claim_number == null) ? "" : drOcc.claim_number);
                                $scope.ElementName.push($scope.ClaimNumber);
                                if (drOcc.claim_number !== "" && drOcc.claim_number !== null) {
                                    $scope.ElementMailLetterName.push($scope.ClaimNumber)
                                }
                            }
                            //LSS - 8783 begin
                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "ALLOCATED") {
                                $scope.Allocated = label + ((drOcc.occurrence_id_reference == 'undefined' || drOcc.occurrence_id_reference == '' || drOcc.occurrence_id_reference == null) ? "" : drOcc.occurrence_id_reference);
                                $scope.ElementName.push($scope.Allocated);
                                if (drOcc.occurrence_id_reference !== "" && drOcc.occurrence_id_reference !== null) {
                                    $scope.ElementMailLetterName.push($scope.Allocated)
                                }
                            }
                           // LSS - 8783 end
                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "POLICY NUMBER") {
                                $scope.PolicyNumber = label + ((drOcc.policy_no == 'undefined' || drOcc.policy_no == '' || drOcc.policy_no == null) ? "" : drOcc.policy_no);
                                $scope.ElementName.push($scope.PolicyNumber);
                                if (drOcc.policy_no !== "" && drOcc.policy_no !== null) {
                                    $scope.ElementMailLetterName.push($scope.PolicyNumber)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "JURISDICTION") {
                                if (oSdDs.responseJSON.Table.length > 0) {
                                    $scope.Juridiction = label + oSdDs.responseJSON.Table["0"].jurisdiction_type_desc;
                                    $scope.ElementName.push($scope.Juridiction);
                                    $scope.ElementMailLetterName.push($scope.Juridiction)
                                }
                                else {
                                    $scope.Juridiction = label + " ";
                                    $scope.ElementName.push($scope.Juridiction);

                                }

                            }
                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "COURT") {
                                $scope.Court = label + drMat.court;
                                $scope.ElementName.push($scope.Court);
                                if (drMat.court != "" && drMat.court != null) {
                                    $scope.ElementMailLetterName.push($scope.Court)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "JUDGE") {
                                drMat.judge_name = drMat.judge_name == null ? '' : drMat.judge_name;
                                $scope.JudgeName = label + drMat.judge_name;
                                $scope.ElementName.push($scope.JudgeName);
                                if (drMat.judge_name !== null && drMat.judge_name != '') {
                                    $scope.ElementMailLetterName.push($scope.JudgeName)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "DOCKET") {
                                $scope.Docket = label + drMat.docket_no;
                                $scope.ElementName.push($scope.Docket);
                                if (drMat.docket_no !== null && drMat.docket_no != "") {
                                    $scope.ElementMailLetterName.push($scope.Docket)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "OPPOSING COUNSEL") {
                                var opp_counsel = oClaimant.responseJSON.Claimant["0"].opposing_counsel_name;
                                opp_counsel = opp_counsel == null ? '' : opp_counsel;
                                $scope.OpposingCounsel = label + opp_counsel;
                                $scope.ElementName.push($scope.OpposingCounsel);
                                if (opp_counsel !== null && opp_counsel != '') {
                                    $scope.ElementMailLetterName.push($scope.OpposingCounsel)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "DATE SERVED") {
                                var dateServed = oClaimant.responseJSON.Claimant["0"].served_dt;
                                dateServed = dateServed == null ? '' : dateServed;
                                $scope.DateServed = label + dateServed;
                                $scope.ElementName.push($scope.DateServed);
                                if (dateServed !== null && dateServed != '') {
                                    $scope.ElementMailLetterName.push($scope.DateServed)
                                }
                            }


                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "ANSWER DUE DATE") {
                                var answerDueDate = oClaimant.responseJSON.Claimant["0"].response_due_dt;
                                answerDueDate = answerDueDate == null ? '' : answerDueDate;
                                $scope.AnswerDueDate = label + answerDueDate;
                                $scope.ElementName.push($scope.AnswerDueDate);
                                if (answerDueDate !== null && answerDueDate != '') {
                                    $scope.ElementMailLetterName.push($scope.AnswerDueDate)
                                }
                            }


                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "INSURED NAME") {
                                $scope.InsuredName = label + drOcc.policy_holder_name;
                                $scope.ElementName.push($scope.InsuredName);
                                if (drOcc.policy_holder_name !== null && drOcc.policy_holder_name != "") {
                                    $scope.ElementMailLetterName.push($scope.InsuredName)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "POLICY EFFECTIVE DATE") {
                      drOcc.pol_eff_dt = drOcc.pol_eff_dt == null ? '' : drOcc.pol_eff_dt;
                            $scope.Policyeffectivedate = label +drOcc.pol_eff_dt;
                                                $scope.ElementName.push($scope.Policyeffectivedate);
                                                if (drOcc.pol_eff_dt !== null && drOcc.pol_eff_dt != "") {
                                                    $scope.ElementMailLetterName.push($scope.Policyeffectivedate)
                                                }
                                             }
                           else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "POLICY EXPIRATION DATE") {
                            drOcc.pol_exp_dt = drOcc.pol_exp_dt == null ? '': drOcc.pol_exp_dt;
                           $scope.Policyexpirationdate = label +drOcc.pol_exp_dt;
                                            $scope.ElementName.push($scope.Policyexpirationdate);
                                                if (drOcc.pol_exp_dt !== null && drOcc.pol_exp_dt != "") {
                                                    $scope.ElementMailLetterName.push($scope.Policyexpirationdate)
                                                }
                                             }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "PLAINTIFF") {
                                $scope.Plaintiff = label + oClaimant.responseJSON.Claimant["0"].claimant_name;
                                $scope.ElementName.push($scope.Plaintiff);
                                if (oClaimant.responseJSON.Claimant["0"].claimant_name !== null && oClaimant.responseJSON.Claimant["0"].claimant_name != "") {
                                    $scope.ElementMailLetterName.push($scope.Plaintiff)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "OTHER CLAIMANTS") {
                                $scope.OtherClaimants = label;
                                $scope.ShowOtherClaimant = true;
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "DEFENDENTS") {
                                $scope.defendants = label + drMat.defendants;
                                $scope.ElementName1.push($scope.defendants);
                                if (drMat.defendants !== null && drMat.defendants != "") {
                                    $scope.ElementMailLetterName1.push($scope.defendants)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "DISTRICT") {
                                if (oSdDs.responseJSON.Table1.length > 0) {
                                    $scope.District = label + oSdDs.responseJSON.Table1["0"].district_name;
                                    $scope.ElementName1.push($scope.District);
                                    $scope.ElementMailLetterName1.push($scope.District)
                                }
                                else {
                                    $scope.District = label + " ";
                                    $scope.ElementName1.push($scope.District);
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "DIVISION NAME") {
                                $scope.divisionName = label + drMat.division_name;
                                $scope.ElementName1.push($scope.divisionName);
                                if (drMat.division_name !== null && drMat.division_name != "") {
                                    $scope.ElementMailLetterName1.push($scope.divisionName)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "DIVISION OFFICE NAME") {
                                $scope.divisionOfficeName = label + drMat.division_office_name;
                                $scope.ElementName1.push($scope.divisionOfficeName);
                                if (drMat.division_office_name !== null && drMat.division_office_name != "") {
                                    $scope.ElementMailLetterName1.push($scope.divisionOfficeName)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "CLAIM HANDLER") {
                                var claimHandler = drOcc.claim_handler;
                                claimHandler = claimHandler == null ? '' : claimHandler;
                                $scope.ClaimHandler = label + claimHandler;
                                $scope.ElementName1.push($scope.ClaimHandler);
                                if (claimHandler !== null && claimHandler != '') {
                                    $scope.ElementMailLetterName1.push($scope.ClaimHandler)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "LEAD ATTORNEY") {
                                var leadAttorney = drMat.lead_attorney_name;
                                leadAttorney = leadAttorney == null ? '' : leadAttorney;
                                $scope.lead_attorney_name = label + leadAttorney;
                                $scope.ElementName1.push($scope.lead_attorney_name);
                                if (leadAttorney !== null && leadAttorney != '') {
                                    $scope.ElementMailLetterName1.push($scope.lead_attorney_name)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "COUNTY") {
                                if (oSdDs.responseJSON.Table2.length > 0) {
                                    $scope.County = label + oSdDs.responseJSON.Table2["0"].county_name;
                                    $scope.ElementName1.push($scope.County);
                                    $scope.ElementMailLetterName1.push($scope.County)
                                }
                                else {
                                    $scope.County = label + " ";
                                    $scope.ElementName1.push($scope.County);
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "POLICY LIMITS") {
                                $scope.PolicyLimits = label + drMat.policy_limits;
                                $scope.ElementName1.push($scope.PolicyLimits);
                                if (drMat.policy_limits !== null && drMat.policy_limits != "") {
                                    $scope.ElementMailLetterName1.push($scope.PolicyLimits)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "LINE OF BUSINESS") {
                                var lob = drOcc.line_of_business_cd;
                                lob = lob == null ? '' : lob;
                                $scope.lob = label + lob;
                                $scope.ElementName1.push($scope.lob);
                                if (lob !== null && lob != '') {
                                    $scope.ElementMailLetterName1.push($scope.lob)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "DATE OF LOSS") {
                                var dateOfLoss = drOcc.date_of_loss;
                                dateOfLoss = dateOfLoss == null ? '' : dateOfLoss;
                                $scope.dateOfLoss = label + dateOfLoss;
                                $scope.ElementName1.push($scope.dateOfLoss);
                                if (dateOfLoss !== null && dateOfLoss != '') {
                                    $scope.ElementMailLetterName1.push($scope.dateOfLoss)
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "SALUTATION TITLE") {
                                $scope.saluationTitle = $scope.ElementData[i].element_title;

                            }
                                //Salutation used at the bottom of letter
                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "SALUTATION") {
                                if ($scope.ElementData[i].element_title.toString().trim() !== '' && $scope.ElementData[i].element_title.toString().trim() !== null) {
                                    if ($scope.ElementData[i].element_title.toString().trim().toUpperCase() == "LOGGED ON USER") {
                                        $scope.Salutation = empName;
                                    }
                                    else if ($scope.ElementData[i].element_title.toString().trim().toUpperCase() == "CLAIM REP") {
                                        if (drOcc.claim_handler !== null && drOcc.claim_handler.trim() === '') {
                                            $scope.Salutation = $scope.ElementData[i].element_title.toString().trim();
                                        }
                                        else {
                                            if (drOcc.claim_handler !== null) {
                                                var claimhandler = drOcc.claim_handler.split(" ");
                                                $scope.lastname = claimhandler[0];
                                                $scope.firstname = claimhandler[1];
                                                $scope.middlename = claimhandler[2];
                                                $scope.Salutation = $scope.firstname + " " + $scope.lastname;
                                            }                                            
                                        }
                                    }
                                    else {
                                        $scope.Salutation = $scope.ElementData[i].element_title.toString().trim();
                                    }
                                }
                                else {
                                    $scope.Salutation = drOcc.claim_handler;
                                }
                            }

                            else if ($scope.ElementData[i].element_name != null && $scope.ElementData[i].element_name.toUpperCase().trim() == "DISCLAIMER") {
                                $scope.DISCLAIMER = label;
                            }

                        }
                        //LSS-7431 [Starts]
                        $scope.ParentCompanyName = '';
                        $.ajax({
                            url: getParentCompanyOptions,
                            data: {
                                envId: localStorageService.get("userProfileData").EnvId,
                            },
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
                            },
                            error: function (result) {
                            }
                        });
                        var parent_comp = $scope.ParentCompanyName;
                        parent_comp = parent_comp.toUpperCase();
                        if (parent_comp.search("MET") >= 0 || parent_comp.search("FARMERS") >= 0) {
                            $scope.CCMail = "";
                            var division_nm = drMat.division_name;
                            division_nm = division_nm.toUpperCase();
                            if (division_nm.search("AGENT 360") >= 0 || division_nm.search("FARMERS INSURANCE COMMERCIAL") >= 0) {

                                $scope.BCCMail = "";
                            }
                            else {

                                $scope.BCCMail = "importrequest@farmersinsurance.com";
                            }

                        }
                        //LSS-7431 [Ends]
                    }
                    else {
                        $scope.lblAlAuditorFirstName = oAudData.first_name + ",";
                        $scope.lblAlVerbiage = oAudData.verbiage;
                        $scope.lblAlMatterName = $scope.MAMail.lblMatMsg + drMat.matter_name;
                        $scope.lblAlMatterId = $scope.MAMail.lblMatId + _matterId;
                        $scope.lblAlFirm = $scope.MAMail.lblAsFirm + oAudData.company_name;
                        $scope.lblAlThanks = $scope.MAMail.lblRegards;
                        $scope.arr.push($scope.lblAlMatterName, $scope.lblAlMatterId, $scope.lblAlFirm);
                        console.log($scope.arr);
                    }
                    function SetDynamicLabelText(elementName, elementTitle) {
                        var label = '';
                        if (elementTitle.toString().trim() == '' || elementTitle.toString().trim() == null) {
                            label = elementName.toString();
                        }
                        else {
                            label = elementTitle.toString();
                        }

                        return label + " : ";
                    }



                    var rowLength = oMatterClaimant.length;
                    var reqclaimants = "";
                    var sec = 0;
                    for (i = 0; i < rowLength; i++) {
                        if (oMatterClaimant[i].primary_ind != "Y") {
                            if (sec === 0) {
                                reqclaimants = oMatterClaimant[i].claimant_name;
                                sec = 1;
                            }
                            else { reqclaimants = reqclaimants + "," + oMatterClaimant[i].claimant_name; }
                        }
                    }

                    $scope.OtherClaimants = "Other Claimants:";
                    $scope.OthClaimnts = reqclaimants;

                    dtVerbiage = oSdDs.responseJSON["Table7"];

                    var veribagerowLength = dtVerbiage.length;
                    var bdytext = "";
                    for (i = 0; i < veribagerowLength; i++) {
                        bdytext += "<p>" + dtVerbiage[i].verbiage + "</p>";
                    }

                    $scope.SubEditable = false;
                    var Subflag = '';
                    dtSubEditable = oSdDs.responseJSON["Table8"];
                    for (i = 0; i < dtSubEditable.length; i++) {
                        Subflag = dtSubEditable[i].SUB_EDITABLE;
                    }
                    if (Subflag == "N") {
                        $scope.SubEditable = true;
                    }

                    $scope.trustedHtml = $sce.trustAsHtml(bdytext);
                    $scope.$apply();


                },
                error: function (result) {
                    console.log(result);
                }
            })

        commonLssService.updateFieldSettingsWithMatterInfo("", "");

        $scope.MAMail = commonLssService.getCurrentLabels();
        $scope.MAMailHeader = $scope.MAMail.MAMail_Header;
        $scope.MAMailTo = $scope.MAMail.MAMail_To;
        $scope.MAMailCC = $scope.MAMail.MAMail_CC;
        $scope.MAMailBCC = $scope.MAMail.MAMailBCC;
        $scope.MAMailSubject = $scope.MAMail.MAMail_Subject;
        $scope.MAMailSend = $scope.MAMail.MAMail_Send;
        $scope.lblAddInfo = $scope.MAMail.lblAddInfo;

        $(document).ready(function () {
            var validator = $("#MAForm").kendoValidator().data("kendoValidator");
        });
        //LSS-8368 Begin
        function displayLoading(target) {
            var elementLoadingON = $(target);
            kendo.ui.progress(elementLoadingON, true);
        }
        function displayOffLoading(target) {
            var elementLoadingOff = $(target);
            kendo.ui.progress(elementLoadingOff, false);
        }
        //LSS-8368 End
        $scope.SendEmailtoAssign = function () {
           
            //LSS-8368 Begin
            displayLoading("#MAForm");
            //LSS-8368 End
            if ($scope.files.length != 0) {
                if ($scope.files == "Files") {
                    $scope.files = null;
                }

            if ($scope.files != null) {
                var totalFileSize = 0;
                for (i = 0; i < $scope.files.length; i++) {
                    totalFileSize = totalFileSize + $scope.files[i].OriginalSize;
                }

                if (totalFileSize > 26214400) {
                    e.preventDefault();
                    showLssNotification('', 'Total file attachment size exceeds the allowable limit of 25 MB', 'warning');
                    return false;
                }
            }

                var lenVal = $scope.files.length;
                var successflag = false;
                var msg = ""
                var i = 0;
                var k = 0;
                var fileName = "";
                var fileBytes = 0;
                var count = 0;
                var fileContentType = "";
                var fileContentLength = 0;
                var fileExtension = "";
                var arrName = [];
                if ($scope.files != null) {
                    for (k = 0; k < $scope.files.length; k++) {
                        fileName = $scope.files[k].name;
                        fileBytes = $scope.files[k].size;
                        fileContentType = $scope.files[k].rawFile.type;
                        if (fileContentType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                            fileContentType = 'application/msword';
                        }
                        fileContentLength = $scope.files[k].rawFile.size;
                        var len = $scope.files[k].extension.length;
                        fileExtension = ($scope.files[k].extension).substring(1, len);
                        if (fileExtension === ".msg") { fileContentType = "application/x-msg"; }
                        var fName = "AssignAttach" + drMat.matter_id.toString() + "_" + fileName;
                        var finalName = fName + ':' + fileContentType;
                        finalName = finalName + ':' + $scope.files[k].OriginalSize;
                        arrName.push(finalName);

                        $http.post(saveFileAssignAPI, formData,
                        {
                            withCredentials: false,
                            headers: {
                                'Content-Type': undefined
                            },
                            transformRequest: angular.identity,
                            params: {
                                fileName: fName,
                                contentType: fileContentType, fileLength: fileContentLength, val: k
                            }
                        }).success(function (result) {
                            count++;
                            var errType = "";
                            if (count == lenVal) {
                                if (!$scope.nonPanelDivInd)
                                    callAssignMat(arrName);
                                else
                                    callAssignMatAuditor(arrName);
                            }
                        }).error(function (result) {

                        });
                    }
                }

            }
            else {
                if (!$scope.nonPanelDivInd)
                    callAssignMat();
                else
                    callAssignMatAuditor();
            }

        }

        function callAssignMat(arrName) {

            var MatterIdmail = "Matter ID: <B>" + drMat.matter_id + "</B>";
            var MatterNamemail = "Matter: <B>" + drMat.matter_name + "</B>";
            var ClaimNumbermail = "Claim Number: <B>" + ((drOcc.claim_number == 'undefined' || drOcc.claim_number == '' || drOcc.claim_number == null) ? "" : drOcc.claim_number) + "</B>";
            var Defendents = "Defendents: <B>" + drMat.defendants + "</B>";
            var validator = ValidateEmailAddress();

            if (validator.validate()) {
                $scope.isAssignClicked = true;
                var urllink;
                var mailstring="";
                //mailstring = "Counsel," + "<br/>" + "<br/>"; // LSS-12322
                if (oSdDs.responseJSON["Table4"].length > 0 && oSdDs.responseJSON["Table4"][0].verbiage.toString().trim() != '') { //LSS-12322 
                    mailstring += oSdDs.responseJSON["Table4"][0].verbiage.toString().trim() + "<br/>" + "<br/>";
                }
                else {
                    mailstring = "Counsel," + "<br/>" + "<br/>";// LSS-12322
                }
                if ($scope.files.length != 0) {
                    mailstring += "Attachments Added:" + "<br/>" + "<br/>";
                    mailstring += "<table border=1 cellspacing=0 style='width:55%;'>";
                    for (j = 0; j < $scope.files.length; j++) {
                        mailstring += "<tr>";
                        mailstring += "<td style='padding-left:5px;'>" + $scope.files[j].name + "</td>";
                        mailstring += "</tr>";
                    }
                    mailstring += "</table>" + "<br/>";
                }

                for (i = 0; i < $scope.ElementMailLetterName.length; i++) {
                    mailstring += $scope.ElementMailLetterName[i] + "<br/>";
                }
                if ($scope.OthClaimnts !== null && $scope.OthClaimnts !== "") {
                    mailstring += $scope.OtherClaimants + "<B>" + $scope.OthClaimnts + "</B><br/>" + "<br/>";
                }

                for (i = 0; i < $scope.ElementMailLetterName1.length; i++) {
                    mailstring += $scope.ElementMailLetterName1[i] + "<br/>";
                }

                urllink = " " + _url + "Matter/Matter/sfad?e=" + localStorageService.get("userProfileData").EnvId + "&m=" + _matterId + "&o=" + _matOccId + "\n";

                if ($scope.acc.addInfo !== null && $scope.acc.addInfo !== "") {
                    let additionalInfo = $scope.acc.addInfo.replaceAll("\n", "<br/>");
                    mailstring += "<br/> <br/>" + additionalInfo + "<br/>";
                }
                mailstring += "<br/> <br/>";
                $scope.trustedHtml2 = $sce.trustAsHtml(mailstring);
                $scope.MatterInfoLawFirmValues = localStorageService.get("MatterInfoLawFirmValues");
                $scope.MatterInfoLawFirmValues.FirmStatusId = 2

                $.ajax({
                    url: updateMatterFirmStatusAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        sActionCd: 'U',
                        matterId: _matterId,
                        firmId: (drMat.firm_id == 'undefined' || drMat.firm_id == '' || drMat.firm_id == null) ? 0 : drMat.firm_id,
                        empId: localStorageService.get("userProfileData").EmployeeId,
                        matterFirmStatusInfo: JSON.stringify($scope.MatterInfoLawFirmValues)
                    },
                    dataType: "json",
                    async: false,
                    cache: false,
                });

                //Sending Email
                if (typeof $scope.CCMail === 'undefined')
                    $scope.CCMail = "";

                var mailFromId = commonLssService.getEmailFromAddress(localStorageService.get("userProfileData").UserEmail);
                //LSS-8368 Begin
                displayOffLoading("#MAForm");
                //LSS-8368 End
                
		$scope.ToMail = $scope.ToMail.trimEnd();
                var temp = $scope.ToMail.slice(-1);
                if (temp === ';' || temp === ',') {
                    $scope.ToMail = $scope.ToMail.substring(0, $scope.ToMail.length-1);
                }
		
		var sendemail = $.ajax({
                    url: SendMailForAssignMatterAPI,
                    data: JSON.stringify({
                        envId: localStorageService.get("userProfileData").EnvId,
                        strTo: $scope.ToMail,
                        strFrom: mailFromId,
                        strCc: $scope.CCMail,
                        strBcc: $scope.BCCMail,
                        strUrlLink: urllink,
                        strSubject: $scope.SubjectMail,
                        strBodyMsg: mailstring,
                        jurisdictionTypeCd: $scope.jurisdiction_type_cd,
                        districtId: $scope.district_id,
                        countryId: $scope.county_id,
                        letterType: $scope.LetterType,
                        lobCd: $scope.Lob_Cd,
                        divisionId: $scope.Div_Id,
                        saluationTitle: $scope.saluationTitle == undefined ? "" : $scope.saluationTitle,
                        Salutation: $scope.Salutation == undefined ? "" : $scope.Salutation,
                        DISCLAIMER: $scope.DISCLAIMER == undefined ? "" : $scope.DISCLAIMER,
                        matterId: _matterId,
                        empid: localStorageService.get("userProfileData").EmployeeId,
                        div_office_id: $scope.Div_office_id,
                        userId: localStorageService.get("userProfileData").EmployeeId,
                        sMatterName: drMat.matter_name,
                        EmailPath: invoiceReportEmailUrl,
                        names: (arrName || '') == '' ? '' : arrName.join('|'),
                        firmId: _firmId
                    }),
                    dataType: "json",
                    async: false,
                    cache: false,
                    type: 'POST',
                    contentType: "application/json",
                    success: function (result) {
                        localStorageService.add("cDirty", 'false');
                        bootbox.dialog({
                            message: $scope.MAMail.MsgMailSent,
                            title: $scope.MAMail.lblAssignTtlM,
                            closeButton: false,
                            buttons: {
                                OK: {
                                    label: $scope.MAMail.lblCOk,
                                    callback: function () {
                                        $("body").removeClass("body-noscroll");
                                        $(window).off('resize');
                                        cleanUpUploader();
                                        var currentPageTemplate = $route.current.templateUrl;
                                        $templateCache.remove(currentPageTemplate);
                                        $route.reload();
                                    }
                                }
                            }
                        });
                    },
                    error: function (result) {
                        showLssNotification('', "Assign Matter" + result.responseText, 'Error');
                    }
                });

            }
            else {
                displayOffLoading("#MAForm");
            }
        }

        function callAssignMatAuditor(arrName) {
            var validator = ValidateEmailAddress();

            if (validator.validate()) {
                $scope.isAssignClicked = true;
                var urllink;
                var mailstring;

                mailstring = $scope.lblAlAuditorFirstName + "<br/> <br/>" + $scope.lblAlVerbiage.trim()
                        + "<br/> <br/>" + $scope.lblAlMatterName + "<br/>" + $scope.lblAlMatterId + "<br/>" + $scope.lblAlFirm + "<br/>";
                if ($scope.files.length != 0) {
                    mailstring += "Attachments Added:" + "<br/>" + "<br/>";
                    mailstring += "<table border=1 cellspacing=0 style='width:55%;'>";
                    for (j = 0; j < $scope.files.length; j++) {
                        mailstring += "<tr>";
                        mailstring += "<td style='padding-left:5px;'>" + $scope.files[j].name + "</td>";
                        mailstring += "</tr>";
                    }
                    mailstring += "</table>" + "<br/>";
                }
                if ($scope.acc.addInfo !== null && $scope.acc.addInfo !== "") {
                    let additionalInfo = $scope.acc.addInfo.replaceAll("\n", "<br/>");
                    mailstring += "<br/>" + additionalInfo;
                }
                urllink = " " + _url + "Matter/Matter/MatterInfo/" + _matterId + "," + ((drMat.firm_id || 0) == 0 ? 0 : drMat.firm_id) + ",NOPOPUP"  + " ";

                mailstring += "<br/> <br/>" + '<a href="' + urllink + '">' + urllink + '</a>';
                mailstring += "<br/> <br/>" + $scope.lblAlThanks + "," + "<br/>" + oAudData._empName + "<br/> <br/> <br/>";

                mailstring += $scope.MAMail.lblMailMsg;

                if (typeof $scope.CCMail === 'undefined')
                    $scope.CCMail = "";
                var mailFromId = commonLssService.getEmailFromAddress(localStorageService.get("userProfileData").UserEmail);
                //LSS-8368 Begin
                displayOffLoading("#MAForm");
                //LSS-8368 End
                var sendemail = $.ajax({
                    url: sendAuditorMailAPI,
                    data: {
                        envid: localStorageService.get("userProfileData").EnvId,
                        strTo: $scope.ToMail,
                        strFrom: mailFromId,
                        strCc: $scope.CCMail,
                        strBcc: $scope.BCCMail,
                        strSubject: $scope.SubjectMail,
                        strBodyMsg: mailstring,
                        userId: localStorageService.get("userProfileData").EmployeeId,
                        matterId: _matterId,
                        names: (arrName || '') == '' ? '' : arrName.join('|')
                    },
                    dataType: "json",
                    async: false,
                    cache: false,
                    success: function (result) {
                        cleanUpUploader();
                        var currentPageTemplate = $route.current.templateUrl;
                        $templateCache.remove(currentPageTemplate);
                        $route.reload();
                    },
                    error: function (result) {
                        showLssNotification('', "Assign Matter to Auditor" + result, 'Error');
                    }
                });
            }
            else {
                displayOffLoading("#MAForm");
            }
        }

        $scope.AddFiles = function () {
            $window.scrollTo(0, 0);
            if (!$scope.Document) {
                $scope.Document = true;
                $("#files").kendoUpload({
                    async: {
                        removeUrl: "remove",
                        autoUpload: false,
                        withCredentials: false
                    },
                    template: "<div class='file-wrapper'>" +
    "File Name: #=name#" +
    "<br>File Size: #=size# " +
    "<button type='button' class='k-upload-action' style='position: absolute; top: 0; right: 0;'></button>" +
"</div>",
                    multiple: true,
                    localization: {
                        dropFilesHere: "DropFileHere",
                        select: $scope.MAMail.lblSelFiles
                    },
                    remove: onRemove,
                    upload: onUpload,
                    select: onSelect,
                    progress: onProgress,
                    success: onSuccess,
                    cancel: onCancel,
                    error: onError,
                    complete: onComplete
                });
            }
        }
        function onRemove(e) {
            var i = 0;
            for (i = 0; i < e.files.length; i++) {
                $scope.files.splice($scope.files.indexOf(e.files[i]), 1)
            }
        }

        function onError(e) {

        }

        function onSelect(e) {
            $scope.filesizeinbytes = [];
            $scope.filesizeinbytes.push(e.files);
            var totalFileSize = 0;

            for (i = 0; i < $scope.filesizeinbytes[0].length; i++) {
                totalFileSize = totalFileSize + $scope.filesizeinbytes[0][i].size;
            }

            if (totalFileSize > 26214400) {
                e.preventDefault();
                showLssNotification('', 'Attachment size exceeds the allowable limit of 25 MB', 'warning');
                return false;
            }

            return CheckFileExtension(e);
        }

        function onComplete(e) {

            e.sender.element.closest('.k-upload').find('.k-upload-status.k-upload-status-total').hide();
            $scope.files = null;
        }
        function onProgress(e) {

        }
        function onCancel(e) {

        }
        function onSuccess(e) {

            e.size = 2000;
        }
        function onUpload(e) {

            var xhr = e.XMLHttpRequest;
            if (xhr) {
                xhr.addEventListener("readystatechange", function (e) {
                    if (xhr.readyState == 1 /* OPENED */) {
                        CheckJWTExpirationAndIssueNewToken(); //LSS-7559
                        var userProfileData = localStorageService.get("userProfileData");
                        if (userProfileData !== undefined && userProfileData !== null)
                            xhr.setRequestHeader('Authorization', "Bearer " + userProfileData.Token);
                    }
                });
            }
        }

        $scope.setFiles = function (element) {
            $scope.$apply(function (scope) {
                $scope.files1 = [];
                for (var i = 0; i < element.files.length; i++) {
                    if (FileFilter.indexOf("." + element.files[i].name.split(".")[element.files[i].name.split(".").length - 1]) != -1) {
                        $scope.files1.push(element.files[i]);
                        formData.append("file", $scope.files1[i]);
                    }
                    else {
                        $scope.files1 = [];
                        break;
                    }
                }

            });
        };

        function CheckFileExtension(e) {
            var isValid = true;
            var files = e.files;
            if (files !== null) {
                var extension = files[0].extension;
            }
            isFileSelected = true;

            $scope.FileIcon = addExtensionClass(extension);
            var message = "";
            for (var i = 0; i < e.files.length; i++) {
                if (FileFilter.indexOf(e.files[i].extension) == -1) {
                    message = message + "\u2022" + " " + e.files[i].name + " " + '- Invalid File<br />'
                    e.preventDefault();
                    isValid = false;
                }
            }

            if (message == "") {
                setFilesPro(e);
            }

            if (e.files.length >= 1) {
                $scope.IsSaveDocMgmtEnable = false;
                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            }
            if (message != "") {
                showLssNotification('', message, 'warning');
            }

            return isValid;
        }

        function setFilesPro(e) {
            for (var i = 0; i < e.files.length; i++) {
                e.files[i].OriginalSize = e.files[i].size;
                if ((e.files[i].size / 1024) / 1024 > 1) {
                    e.files[i].size = ((e.files[i].size / 1024) / 1024).toFixed(2) + " MB";
                }
                else if (e.files[i].size > 1000) {
                    e.files[i].size = (e.files[i].size * 0.001).toFixed(2) + " KB"
                }
                else
                    e.files[i].size = e.files[i].size + " bytes";
                e.files[i].size = e.files[i].size + ", ";
                $scope.files.push(e.files[i]);
            }
            if ($scope.files.length >= 1) {
                $scope.files[$scope.files.length - 1].size = $scope.files[$scope.files.length - 1].size.slice(0, -2);
            }
        };

        function addExtensionClass(extension) {
            switch (extension.toLowerCase()) {
                case '.jpg':
                case '.img':
                case '.png':
                case '.gif':
                    return "img-file";
                case '.doc':
                case '.docx':
                    return "doc-file";
                case '.ppt':
                case '.pptx':
                    return "ppt-file";
                case '.xls':
                case '.xlsx':
                    return "xls-file";
                case '.pdf':
                    return "pdf-file";
                case '.zip':
                case '.rar':
                    return "zip-file";
                default:
                    return "default-file";
            }
        }

        function cleanUpUploader() {
            $(".k-upload-files.k-reset").find("li").remove();
            $scope.Document = false;
            $scope.files = [];
        }

    })

    function ValidateEmailAddress() {
        var ReportHeader = $("#MAForm")[0];
        var mailFrom = $("#MAForm").find("#MailFrom")[0];
        var mailTo = $("#MAForm").find("#MailTo")[0];
        var mailCC = $("#MAForm").find("#MailCC")[0];
        var mailBCC = $("#MAForm").find("#MailBCC")[0];
        var mailSubject = $("#MAForm").find("#Subject")[0];
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;
        var validator = commonLssService.EmailValidation(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);
        return validator;
        }

        //LSS-5646 - Set report content height based on window height.
        function resizeFixed() {
            var windowHeight = $(window).height();
            var reportHeaderHeight = $("#MAForm").outerHeight();
            $("#contentbody").height(windowHeight - reportHeaderHeight - 120);
        }

        $("body").addClass("body-noscroll");

        $(".vwpanel").find(".vwpanel-close").on("click", function () {
            $("body").removeClass("body-noscroll");
            $(window).off('resize');
        });

        //LSS-6168 - Remove body-noscroll class from body, when location change starts
        $scope.$on('$locationChangeStart', function (event, next, current) {
            $("body").removeClass("body-noscroll");
            $(window).off('resize');
        });

        resizeFixed();
        $(window).resize(resizeFixed);
}]);