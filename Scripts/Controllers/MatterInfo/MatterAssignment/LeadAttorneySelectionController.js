lssMvcApp.controllerProvider.register("lasMatter", ['$scope', '$sce', 'commonLssService', function ($scope, $sce, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Lead Attorney Selection");

        var envid = location.hash.substr(1).split("?")[1].split("&")[0].split("=")[1];
        var _matterId = location.hash.substr(1).split("?")[1].split("&")[1].split("=")[1];

        var _matOccId = location.hash.substr(1).split("?")[1].split("&")[2].split("=")[1];
        var _primaryClaimantId = location.hash.substr(1).split("?")[1].split("&")[3].split("=")[1];
        var _DxMSG = location.hash.substr(1).split("?")[1].split("&")[4].split("=")[1];
        _DxMSG = decodeURIComponent(_DxMSG);
        var IsAcceptPendingAct = localStorageService.get("AcceptMatPA");

        //Globalisation
        //$scope.LASelection = GetScreenLocalizationLabels("Assign Matter to LAWFirm");

        $scope.LASelection = commonLssService.getCurrentLabels();
        $scope.MALeadAttorneySelectionHeader = $scope.LASelection.MALeadAttorneySelection_Header;
        $scope.MALeadAttorneySelectionLASelection = $scope.LASelection.MALeadAttorneySelection_LASelection;
        $scope.MALeadAttorneySelectionOk = $scope.LASelection.MALeadAttorneySelection_Ok;
        $scope.MALeadAttorneySelectionCancel = $scope.LASelection.MALeadAttorneySelection_Cancel;
        //////////////////////////////    Lead Attorny Selection   /////////////////////////////////////////////////////////////////
        $('#layoutHeader').hide(); //Hide the layout header.
        $('#layoutFooter').hide(); //Hide the layout footer.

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
        $scope.MatterId = $scope.LASelection.lblMatterId + drMat.matter_id;
        $scope.MatterName = $scope.LASelection.lblMatterName + drMat.matter_name;
        $scope.ClaimNumber = $scope.LASelection.lblClaimNumber + ((drOcc.claim_number == 'undefined' || drOcc.claim_number == '' || drOcc.claim_number == null) ? "" : drOcc.claim_number);
        $scope.PolicyNumber = $scope.LASelection.lblPolicyNumber + ((drOcc.policy_no == 'undefined' || drOcc.policy_no == '' || drOcc.policy_no == null) ? "" : drOcc.policy_no);
        $scope.Claimant = $scope.LASelection.lblClaimant + ((reqclaimants == 'undefined' || reqclaimants == '' || reqclaimants == null) ? "" : reqclaimants);
        $scope.Insured = $scope.LASelection.lblInsured + ((drOcc.policy_holder_name == 'undefined' || drOcc.policy_holder_name == '' || drOcc.policy_holder_name == null) ? "" : drOcc.policy_holder_name);

        $scope.selectedtimekeeper = null;
        $scope.timekeepersdata = [];
        $scope.timekeepersdata = $.ajax({
            url: getTimekeepersAPI,
            data: {
                envId: envid,
                _matterId: _matterId
            },
            dataType: "json",
            async: false,
        }).responseJSON["Table"];

        if (_DxMSG !== "" && typeof _DxMSG !== undefined)
        {
        //bootbox.dialog({
        //    message: _DxMSG,
        //    title: $scope.LASelection.OperationSuccessfulMessage,
        //    buttons: {
        //        Ok: {
        //            label: "OK",
        //            callback: function () {



        //            }
        //        }
        //    }
            //});
            showLssNotification('', _DxMSG, 'success');
        }

        // Ok Click button starts here
        $scope.OkClick = function () {
            var validator = $("#AttorneySelection").kendoValidator().data("kendoValidator");
            if (validator.validate()) {
                var strMsgDisplay = $scope.LASelection.AcceptanceRecordedMessage;
                if ($scope.timekeepersdata.length <= 0) {

                    var strMsgDisplay = $scope.LASelection.NoTimekeeperMessage;
                }
                var strEmailMsg;


                var updateStaffingLeadAttorney = $.ajax({
                    url: UpdateStaffingLeadAttorneyAPI,
                    data: {
                        envId: envid,
                        _matterId: _matterId,
                        lstselected: $scope.selectedtimekeeper.Employee_Id,
                        empId: localStorageService.get("userProfileData").EmployeeId
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        $scope.ApprovalBudget();
                    },
                    error: function (result) {
                    }
                });
                //Update Firm Matter status as "Assigned".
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

                var bEmailSend = true;


                var cMatterAcceptedByLf = "MALF";

                bEmailSend = $.ajax({
                    url: getSendMailIndByEmailTypeCodeAPI,
                    data: {
                        envId: envid,
                        divid: drMat.division_id,
                        cMatterDeclineByLf: cMatterAcceptedByLf,
                        status: 0,
                        _matterId: _matterId
                    },
                    dataType: "json",
                    async: false,
                }).responseJSON;

                if (bEmailSend) {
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
                            cMatterDeclineByLf: cMatterAcceptedByLf,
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
                        strMsgDisplay += $scope.LASelection.EmailNotExistsMessage;
                    }

                    if (sTo != "none" && sTo != "") {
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
                                showLssMessage($scope.LASelection.AcceptDeclineTitle, result, "");
                            }
                        });
                    }
                }

                bootbox.dialog({
                    message: strMsgDisplay,
                    title: $scope.LASelection.OperationSuccessfulMessage,
                    buttons: {
                        Ok: {
                            label: $scope.LASelection.lblMatOkSave,
                            callback: function () {
                                localStorageService.add("AcceptMatPA", "N");
                                bootbox.dialog({
                                    message: $scope.LASelection.RedirectMatterInfoMessage + _matterId,
                                    title: $scope.LASelection.QuestionTitle,
                                    buttons: {
                                        Yes: {
                                            label: $scope.LASelection.lblMatYesSave,
                                            callback: function () {
                                                $('#layoutHeader').show(); //Hide the layout header.
                                                $('#layoutFooter').show(); //Hide the layout footer.
                                                window.location.href = returnFullUrl('/Matter/Matter/MatterInfo/' + drMat.matter_id + ',' + drMat.firm_id);
                                            }
                                        },
                                        No: {
                                            label: $scope.LASelection.lblMatNoSave,
                                            callback: function () {
                                                if (IsAcceptPendingAct == "Y") {
                                                    window.location.href = returnFullUrl('/Tools/Todo/');

                                                }
                                                else {
                                                    window.location = returnFullUrl("/Login");
                                                    var win = window.open("", "_self");
                                                    win.opener = true;
                                                    win.close();

                                                }

                                            }
                                        }
                                    }
                                });
                            }
                        }
                    }
                });
            }
        };
        
        $scope.ApprovalBudget = function () {
            $.ajax({
                url: CreateBudgetAutoApproval,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    _matterId: _matterId,
                    empId: localStorageService.get("userProfileData").EmployeeId
                },
                async: true,
                success: function (result) {
                    if (result == 1) {
                        showLssMessage("Budget Auto Approved", "Budget has been Auto-Approved for the matter: " + _matterId, "");
                        $scope.SendMailForAutoApprovalBudget();
                    }
                },
                error: function (result) {
                }
                
            });
        }
        debugger
        $scope.SendMailForAutoApprovalBudget = function () {
            $.ajax({
                url: SendMailForAutoApproval,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    _matterId: _matterId,
                    empId: localStorageService.get("userProfileData").EmployeeId,
                    mattername: drMat.matter_name,
                    empId: localStorageService.get("userProfileData").EmployeeId,
                    firmID: (drMat.firm_id == 'undefined' || drMat.firm_id == '' || drMat.firm_id == null) ? 0 : drMat.firm_id,
                    FirmName: (drMat.firm_name == 'undefined' || drMat.firm_name == '' || drMat.firm_name == null) ? "" : drMat.firm_name,
                    claimNumber: (drOcc.claim_number == 'undefined' || drOcc.claim_number == '' || drOcc.claim_number == null) ? "" : drOcc.claim_number,
                    eventTypeID: localStorageService.get("EventTypeIdLive") == null ? 0 : localStorageService.get("EventTypeIdLive"),
                    LFEmail: localStorageService.get("userProfileData").UserEmail
                },
                dataType: "json",
                async: false,
                success: function (result) {
                },
                error: function (result) {
                }

            });
        }

        $scope.CancelClick = function () {

            window.location.href = returnFullUrl('/Matter/Matter/MatterInfo/' + drMat.matter_id + ',' + drMat.firm_id);
        };

        ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    });

}]);