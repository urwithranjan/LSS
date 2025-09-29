
lssMvcApp.controllerProvider.register("sfadMatter", ['$scope', '$sce', 'commonLssService', function ($scope, $sce, commonLssService) {
    updateTokens();
     $scope.$on("fieldSettingsLoaded", function (e, labels) {
    commonLssService.setTitle("sfad");  //??

    //Initialising the URL, MatterId, and FirmId
    var envid = location.hash.substr(1).split("?")[1].split("&")[0].split("=")[1];
    var _matterId = location.hash.substr(1).split("?")[1].split("&")[1].split("=")[1];

    var _matOccId = location.hash.substr(1).split("?")[1].split("&")[2].split("=")[1];

    var IsAcceptPendingAct = localStorageService.get("AcceptMatPA");

    $('#layoutHeader').hide(); //Hide the layout header.
    $('#layoutFooter').hide(); //Hide the layout footer.

    //Globalisation
     $scope.MAPage = commonLssService.getCurrentLabels();
    $scope.MAPageHeader = $scope.MAPage.MAPage_Header;
    $scope.MAPageAssignVerificationHeader = $scope.MAPage.MAPage_AssignVerificationHeader;
    $scope.MAPageAccept = $scope.MAPage.MAPage_Accept;
    $scope.MAPageDecline = $scope.MAPage.MAPage_Decline;
    $scope.MAPageCancel = $scope.MAPage.MAPage_Cancel;

    ///// //////////////////////////////////////////////////////////Accept and decline page code starts from here//////////////////////////////////////////////////////////
    var ClaimantDt = $.ajax({
        url: getMatterCacheItemsUsingAPI,
        data: {
            envId: envid,
            _matterId: _matterId,
        },
        dataType: "json",
        async: false,
    }).responseJSON["Table1"];



    var ClaimantDtLength = ClaimantDt.length;
    var _primaryClaimantId;
    for (i = 0; i < ClaimantDtLength; i++) {
        if (ClaimantDt[i].primary_ind == "Y")
            _primaryClaimantId = ClaimantDt[i].claimant_id
    }


    var oMatOccDs = $.ajax({
        url: getmatterandOccuranceAPI,
        data: {
            envId: envid,
            matterId: _matterId,
            matOccId: _matOccId
        },
        dataType: "json",
        async: false,
    });


    var drMat = oMatOccDs.responseJSON["Mat"][0];
    var drOcc = oMatOccDs.responseJSON["Occ"][0];

    if (drMat === null) {

        bootbox.dialog({
            closeButton: false,
            message: $scope.MAPage.MatterRemovedMessage,
            title: $scope.MAPage.AcceptDeclineTitle,
            buttons: {
                Ok: {
                    label: "OK",
                    callback: function () {
                        window.location = returnFullUrl("Login");
                    }
                }
            }
        });
    }

    var oClaimant = $.ajax({
        url: getClaimantAPI,
        data: {
            envId: envid,
            _primaryClaimantId: _primaryClaimantId,
            _matterId: _matterId
        },
        dataType: "json",
        async: false,
    }).responseJSON["Claimant"][0];

    var drClaimant;

    if (oClaimant != null) {
        drClaimant = oClaimant;
    }
    // *********1*********) Main check change it to "drMat.firm_id != localStorageService.get("userProfileData").CompanyId"
    if (drMat.firm_id != localStorageService.get("userProfileData").CompanyId) {

        bootbox.dialog({
            closeButton: false,
            message: $scope.MAPage.InvalidCompanyMessage,
            title: $scope.MAPage.AcceptDeclineTitle,
            buttons: {
                Ok: {
                    label: "OK",
                    callback: function () {
                        window.location = returnFullUrl("Login");
                    }
                }
            }
        });
    }
    else if (drMat.matter_status_id == 7) {
        bootbox.dialog({
            closeButton: false,
            message: $scope.MAPage.MatterClosedMessage + drMat.matter_name,
            title: $scope.MAPage.AcceptDeclineTitle,
            buttons: {
                Ok: {
                    label: "OK",
                    callback: function () {
                        window.location = returnFullUrl("Login");
                    }
                }
            }
        });
    }
    else if (drMat.firm_status_id == 3 || drMat.firm_status_id == 4) {
        var Message;
        Message = $scope.MAPage.AlreadyAcceptedorDeclinedMessage;
        bootbox.dialog({
            closeButton: false,
            message: Message,
            title: $scope.MAPage.AcceptDeclineTitle,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        // window.location.href = returnFullUrl("/Login/");
                        window.location = returnFullUrl("Login");
                    }
                },
                No: {
                    label: "No",
                    callback: function () {
                        window.location = returnFullUrl("Login");
                    }
                }
            }
        });
    }


    var sLetterType = 1;
    if (drMat.added_by_cm_ind === "N")
    { sLetterType = 2; }

    var Lob_Cd = drOcc.line_of_business_cd;
    var Div_Id = drMat.division_id;

    var division_office_id = drMat.division_office_id;
    var oSdDs = $.ajax({
        url: getAssignLetterVenueInfoAPI,
        type: 'POST',
        contentType: "application/json",
        data:JSON.stringify({
            envId: envid,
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
    });
    // For claimant details
    var oMatterClaimant = $.ajax({
        url: getMatterClaimantsAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            _matterId: _matterId
        },
        dataType: "json",
        async: false,
    }).responseJSON["Table"];
    var rowLength = oMatterClaimant.length;
    var reqclaimants = "";
    var sec = 0;
    for (i = 0; i < rowLength; i++) {
        if (oMatterClaimant[i].primary_ind == "Y") {
            reqclaimants = oMatterClaimant[i].claimant_name;

        }
    }
    //end claimant details.
    var mailstringforAcceptandDecline = "";

    $scope.MatterId = "Matter ID: " + drMat.matter_id;
    $scope.MatterName = "Matter Name: " + drMat.matter_name;
    $scope.ClaimNumber = "Claim Number: " + ((drOcc.claim_number == 'undefined' || drOcc.claim_number == '' || drOcc.claim_number == null) ? "" : drOcc.claim_number);
    $scope.PolicyNumber = "Policy Number: " + ((drOcc.policy_no == 'undefined' || drOcc.policy_no == '' || drOcc.policy_no == null) ? "" : drOcc.policy_no);
    $scope.Claimant = "Claimant: " + ((reqclaimants == 'undefined' || reqclaimants == '' || reqclaimants == null) ? "" : reqclaimants);
    $scope.Insured = "Insured: " + ((drOcc.policy_holder_name == 'undefined' || drOcc.policy_holder_name == '' || drOcc.policy_holder_name == null) ? "" : drOcc.policy_holder_name);

    //looping the Accept and Decline text Veribage
    for (i = 0; i < oSdDs.responseJSON["Table6"].length; i++) {
        mailstringforAcceptandDecline += "<p>" + oSdDs.responseJSON["Table6"][i].verbiage + "</p>";
    }

    $scope.trustedHtml = $sce.trustAsHtml(mailstringforAcceptandDecline);


    //Accept button code starts here
    $scope.AcceptClick = function (type) {        
        var UpdateMatterFirmStatusDate = $.ajax({
            url: UpdateMatterFirmStatusDateAPI,
            data: {
                envId: envid,
                _matterId: _matterId,
                _firmId: (drMat.firm_id == 'undefined' || drMat.firm_id == '' || drMat.firm_id == null) ? 0 : drMat.firm_id,
                status: 3,
                empid: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            async: false,
        });

        var strDxMSG = "";
        if (UpdateMatterFirmStatusDate.responseJSON["ErrMessages"] != undefined) {
            // alert(UpdateMatterFirmStatusDate.responseJSON["ErrMessages"][0].ErrorDescription);            
            strDxMSG = "Your decision to Accept this Matter has been recorded. However, there was a problem sending a message to ClaimCenter:\r\n" + UpdateMatterFirmStatusDate.responseJSON["ErrMessages"][0].ErrorDescription;
        }
        //var a = JSON.parse(UpdateMatterFirmStatusDate);
       
        if (strDxMSG != "") {
            
            window.location.href = returnFullUrl('/Matter/Matter/LeadAttorneySelection?e=' + envid + '&m=' + drMat.matter_id + '&o=' + drMat.occurrence_id + '&p=' + _primaryClaimantId + '&msg=' + strDxMSG);
        }
        else {
            window.location.href = returnFullUrl('/Matter/Matter/LeadAttorneySelection?e=' + envid + '&m=' + drMat.matter_id + '&o=' + drMat.occurrence_id + '&p=' + _primaryClaimantId + '&msg=' + strDxMSG);
        }

    };


    //Decline button code starts here
    $scope.DeclineClick = function (type) {
        var strMsgDisplay = $scope.MAPage.DeclineSuccessMessage;

        var UpdateMatterFirmStatusDate = $.ajax({
            url: UpdateMatterFirmStatusDateAPI,
            data: {
                envId: envid,
                _matterId: _matterId,
                _firmId: (drMat.firm_id == 'undefined' || drMat.firm_id == '' || drMat.firm_id == null) ? 0 : drMat.firm_id,
                status: 4,
                empid: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            async: false,
        });

        var bEmailSend = true;
        var retStr;
        var cMatterDeclineByLf = "MDLF";

        bEmailSend = $.ajax({
            url: getSendMailIndByEmailTypeCodeAPI,
            data: {
                envId: envid,
                divid: Div_Id,
                cMatterDeclineByLf: cMatterDeclineByLf,
                status: 0,
                _matterId: _matterId
            },
            dataType: "json",
            async: false,
        }).responseJSON;


        if (bEmailSend) {
            //check drMat.matter_name,drMat.firm_name, claimNo
            var svcPlanEmailAddresses = $.ajax({
                url: GetEmailAddressesAPI,
                data: {
                    envId: envid,
                    iMatterId: _matterId
                },
                dataType: "json",
                async: false,
            }).responseJSON["dtEmailAddresses"][0];

            var strClEmailAddress = svcPlanEmailAddresses.strClEmailAddress;
            var strLfEmailAddress = svcPlanEmailAddresses.strLfEmailAddress;
            var sClEmpName = svcPlanEmailAddresses.sClEmpName;
            var sLfEmpName = svcPlanEmailAddresses.sLfEmpName;
            var Aux_CR_Email = svcPlanEmailAddresses.Aux_CR_Email;
            var ASTERISK_CLAIM_NO_EMAIL_SUBJECT = svcPlanEmailAddresses.ASTERISK_CLAIM_NO_EMAIL_SUBJECT;

            var svcPlanEmailMessage = $.ajax({
                url: GenerateEmailMessageAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    cMatterDeclineByLf: cMatterDeclineByLf,
                    EmployeeEmailAddress: localStorageService.get("userProfileData").UserEmail,
                    strClEmailAddress: strClEmailAddress,
                    Aux_CR_Email: Aux_CR_Email,
                    iMatterId: _matterId,
                    sMatterName: (drMat.matter_name == 'undefined' || drMat.matter_name == '' || drMat.matter_name == null) ? "" : drMat.matter_name,
                    sFirmName: (drMat.firm_name == 'undefined' || drMat.firm_name == '' || drMat.firm_name == null) ? "" : drMat.firm_name,
                    claimNo: (drOcc.claim_number == 'undefined' || drOcc.claim_number == '' || drOcc.claim_number == null) ? "" : drOcc.claim_number,
                    ASTERISK_CLAIM_NO_EMAIL_SUBJECT: ASTERISK_CLAIM_NO_EMAIL_SUBJECT
                },
                dataType: "json",
                async: false,
            }).responseJSON["dtEmailMessage"][0];

            //check svcPlanEmailMessage
            var sMsg = svcPlanEmailMessage.sMsg;
            var sTo = svcPlanEmailMessage.sTo;
            var sFrom = svcPlanEmailMessage.sFrom;
            var sCc = svcPlanEmailMessage.sCc;
            var sBcc = svcPlanEmailMessage.sBcc;
            var sSubjectLine = svcPlanEmailMessage.sSubjectLine;
            var sBodyText = svcPlanEmailMessage.sBodyText;

            if (sTo == "none" || sTo == "") {
                strMsgDisplay += $scope.MAPage.EmailNotExistsMessage;
            }

            var sendemail = $.ajax({
                url: sendemailAPI,
                data: {
                    envId: envid,
                    strTo: sTo,
                    strFrom: sFrom,
                    strCc: sCc,
                    strBcc: sBcc,
                    strSubject: sSubjectLine,
                    strBodyMsg: sBodyText,
                    matterId: _matterId,
                    firmId: localStorageService.get("userProfileData").CompanyId,
                    lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId
                },
                dataType: "json",
                async: false,
                success: function (result) {
                },
                error: function (result) {
                    showLssMessage($scope.MAPage.AcceptDeclineTitle, result, "");
                }
            });

        }

        if (!bEmailSend) {

            strMsgDisplay += $scope.MAPage.EmailSendingFailed;
        }

        bootbox.dialog({
            closeButton: false,
            message: strMsgDisplay,
            title: $scope.MAPage.OperationSuccessfulMessage,
            buttons: {
                Ok: {
                    label: "OK",
                    callback: function () {
                        localStorageService.add("AcceptMatPA", "N");
                        if (IsAcceptPendingAct == "Y") {
                            window.location.href = returnFullUrl('/Tools/Todo/');

                        }
                        else {
                            window.location = returnFullUrl("Login");
                        }
                    }
                }
            }
        });

    };

    $scope.CancelClick = function (type) {
        window.location.href = returnFullUrl('/Tools/Todo');
    };
            });
}]);