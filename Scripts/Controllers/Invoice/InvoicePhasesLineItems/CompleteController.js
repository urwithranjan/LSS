lssMvcApp.controllerProvider.register("CompleteProcessCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Complete Process");
    var SelectedMatterID = localStorageService.get("SelectedMatterId");
    var SelectedMatterIDS = localStorageService.get("selectedinvoiceswithMatter");
    var selectLimatter = [];
    var lstInvoiceMatter = "";
    $scope.setFlg = false;
    $.each(SelectedMatterIDS, function (index, itemval) {
        selectLimatter.push(itemval.MatterID);
        lstInvoiceMatter = lstInvoiceMatter + itemval.MatterID + "~" + itemval.Invoiceid + ",";

    });
    if (String(selectLimatter) != "[]")
        selectLimatter = selectLimatter.join();

    localStorageService.remove('QAReviewEmployeeId');

    $scope.CompleteInvoice = true;
    var PhaseMilestone = localStorageService.get("milestone");
    var InvsForCompletion = [];
    $scope.lstInvoicesForCompletion = [];
    $scope.NotificationArry = [];
    $scope.FinalisationArry = [];
    $scope.ProcessNotification = false;
    $scope.ProcessFinalization = false;
    $scope.QAReqId = "N";
    $scope.AuditorReviewerorApprover = "";
    $scope.DaysToPass = 0;
    $scope.SendBatchEmail = "";
    $scope.SendEmailQAReview = "";
    $scope.ApprThresholdAmt = 0;
    $scope.AllDisabled = false;
    $scope.Component = localStorageService.get("invPhaseCode");
    localStorageService.add("NOTInv", null);
    localStorageService.add("FINInv", null);
    $scope.Labels = commonLssService.getCurrentLabels();
    if ($scope.PhaseCode === "ANA" || $scope.PhaseCode === "RVW") {
        $scope.HeaderMsg = $scope.Labels.HeaderNotficationMsgPart1;
        $scope.HeaderMsg = $scope.HeaderMsg + " " + $scope.Labels.HeaderNotficationMsgPart2;
        $scope.HeaderMsg = $scope.HeaderMsg + " " + $scope.Labels.HeaderNotficationMsgPart3;
        $scope.HeaderMsg = $scope.HeaderMsg + " " + $scope.Labels.HeaderNotficationMsgPart4;
    }
    else if ($scope.PhaseCode === "RES") {
        $scope.HeaderMsg = $scope.Labels.HeaderFinalizationMsgPart1;
        $scope.HeaderMsg = $scope.HeaderMsg + $scope.Labels.HeaderFinalizationMsgPart2;
    }
    else if ($scope.PhaseCode === "IRE") {
        $scope.HeaderMsg = $scope.Labels.IREHeaderMsg;
    }
    var frCombination = localStorageService.get("GetFRCombination");
    if (!frCombination)
        frCombination = "";

    BuildNavigationList();
    $scope.txtCompanyName = '';
    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.txtCompanyName = result[0].PARENT_COMPANY_NAME;
        },
        error: function (result) {
        }
    });

    if ($scope.txtCompanyName == 'Amerisafe' || $scope.txtCompanyName == 'Florida Peninsula') {
        $scope.chkInvOptions = $scope.CompleteInvDetails.length > 0 ? $scope.CompleteInvDetails[$scope.CompleteInvDetails.length - 1].InvoiceId : $scope.CompleteInvDetails[0].InvoiceId;
    }
    else {
        if ($scope.fMileStone === "IRE") {
            if ($scope.ReconsettingForNotes == "Y~WITH NOTES,")
                $scope.chkInvOptions = $scope.CompleteInvDetails[0].InvoiceId + "With";
                //$("#" + $scope.fInvoiceID + "With").prop("checked", true);
            else
                $scope.chkInvOptions = $scope.CompleteInvDetails[0].InvoiceId;
        }
        else {
            for (var i = 0; i < $scope.CompleteInvDetails.length; i++) {
                if ($scope.CompleteInvDetails[i].InvoiceId !== "IDComp" && $scope.CompleteInvDetails[i].InvoiceId !== "IDCompQA") {
                    if ($scope.CompleteInvDetails[i].IsInvoiceComplete == false) {
                        $scope.chkInvOptions = $scope.CompleteInvDetails[i].InvoiceId;
                        break;
                    }
                }
            }
        }
    }

    if ($scope.QAReqId == "Y") {
        switch ($scope.AuditorReviewerorApprover) {
            case "N":
                $scope.chkInvOptions = "IDCompQA";

                if ($scope.PhaseCode === "RVW") {
                    $scope.AllDisabled = true;
                }
                break
            case "DaysNotMatch":
                bootbox.dialog({
                    closeButton: false,
                    message: kendo.format($scope.Labels.DaysNotPassedYet, $scope.DaysToPass),
                    title: $scope.Labels.LegalSolutionSuite,
                    buttons: {
                        Ok: {
                            label: "Ok",
                            callback: function () {
                                localStorageService.add("InvoicePhaseHomeGridPageProceed", "true");
                                window.location.href = returnFullUrl('/Invoice/InvoicePhasesHome');
                            }
                        }

                    }
                });
                break
            case "ThresoldAmtNotMatch":
                bootbox.dialog({
                    closeButton: false,
                    message: kendo.format($scope.Labels.AmountLargerThanThreshold, $scope.ApprThresholdAmt),
                    title: $scope.Labels.LegalSolutionSuite,
                    buttons: {
                        Ok: {
                            label: "Ok",
                            callback: function () {
                                localStorageService.add("InvoicePhaseHomeGridPageProceed", "true");
                                window.location.href = returnFullUrl('/Invoice/InvoicePhasesHome');
                            }
                        }

                    }
                });
                break;
        }
    }

    function BuildNavigationList() {       
        var IndexOfInv = lstInvoiceMatter.lastIndexOf(",");
        var invlstInvoiceMatter = lstInvoiceMatter.substring(0, IndexOfInv)

        $.ajax({
            url: buildNavigationListAPI,
            data: {
                EnvId: localStorageService.get("userProfileData").EnvId,
                EmpId: localStorageService.get("userProfileData").EmployeeId,
                Component: $scope.Component,
                lstInvoiceMatter: invlstInvoiceMatter,
                sInvoiceIds: localStorageService.get("InvsForCompletion"),
                initFRCombination: frCombination
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.fMileStone; $scope.fInvoiceID;
                $scope.HasNot = result.HasNotificationInvoice;
                $scope.HasFin = result.HasFinalizationInvoice;
                $scope.CompleteInvDetails = result.lstCompleteInvDetails;
                //$scope.CompleteInvDetails1 = result.lstCompleteInvDetails.slice(0);
                $scope.CompleteInvDetails1 = angular.copy($scope.CompleteInvDetails);
                $scope.lstInvoicesForCompletion = result.InvoiceArray;
                $scope.NotificationArry = result.NotificationArray;
                $scope.FinalisationArry = result.FinalisationArray;
                $scope.QAReqId = result.QAReqId;
                $scope.AuditorReviewerorApprover = result.AuditorReviewerorApprover;
                $scope.DaysToPass = result.DaysToWait - result.RemainingDays;
                $scope.ApprThresholdAmt = result.ApprThresholdAmt;
                $scope.SendBatchEmail = result.SendBatchEmail;
                $scope.SendEmailQAReview = result.SendEmailQAReview;

                $.each($scope.CompleteInvDetails, function (index, item) {
                    if (item.CurrMilestone === "FIN") {
                        item.IsInvoiceComplete = true;
                        item.IsFINInvoice = false;
                    }
                });

                $.each($scope.CompleteInvDetails1, function (index, item) {

                    if (item.InvoiceId !== "IDComp" && item.InvoiceId !== "IDCompQA") {
                        if (item.CurrMilestone === "FIN") {
                            item.diable = true;
                        } else { item.disable = false; }
                    } else { item.disable = false; }

                    if (item.CurrMilestone === "IRE") {
                        $scope.fMileStone = item.CurrMilestone;
                        $scope.fInvoiceID = item.InvoiceId;
                        if (item.CompletionText === "Complete and Send Email with Notes")
                            item.InvoiceId1 = item.InvoiceId + "With";
                        else
                            item.InvoiceId1 = item.InvoiceId;
                    }
                    else {
                        item.InvoiceId1 = item.InvoiceId;
                    }
                });

                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
            },
            error: function (result) {
                alert(result);
            }
        });

        return InvsForCompletion;
    }

    $("#btnOK").on("click", function () {
        if ($scope.HasNot) {

            localStorageService.add("InvoiceStatus", "Notification Letter");
            localStorageService.add("InvoiceType", "NL");
        }
        if ($scope.HasFin) {

            localStorageService.add("InvoiceStatus", "Recap Letter");
            localStorageService.add("InvoiceType", "RP");
        }
        if ($scope.chkInvOptions.endsWith('With')) {
            $scope.SelectedInvoiceId = $scope.chkInvOptions.substring(0, $scope.chkInvOptions.length - 4);
        }
        else {
            $scope.SelectedInvoiceId = $scope.chkInvOptions;
        }
        $scope.ForQAreviewCompletion = $scope.SelectedInvoiceId == "IDCompQA";

        if ($scope.lstInvoicesForCompletion.length > 1 && $scope.ForQAreviewCompletion) {
            bootbox.alert({
                message: $scope.Labels.CompleteReviewSendItApproverMsg, title: $scope.Labels.LegalSolutionSuite
            });
            return;
        }

        $.each($scope.CompleteInvDetails, function (index, item) {
            if (item.InvoiceId === $scope.SelectedInvoiceId) {
                $scope.SelectedDestination = item.Destination;
                $scope.CurrentMilestone = item.CurrMilestone;
                $scope.SelectedNextMilestone = item.NextMilestone;
                $scope.NextMileStoneComponent = item.NxtMStoneComp;
                $scope.SelectedCompletionText = item.CompletionText;
            }
        });

        if ($scope.SelectedDestination === "Reconsideration") {
            $scope.SelectedCompletionText = $('#' + $scope.chkInvOptions).parent().text().trim();
            ProcessInvoiceReconsiderationLetter($scope.SelectedInvoiceId);
            return;
        }

        if ($scope.SelectedDestination !== "Notification" && $scope.SelectedDestination !== "Finalization") {
            $scope.ProcessAllInvoices();
        }
        else {
            setInvMilestoneForNotInv();
        }
    });

    $scope.ProcessAllInvoices = function () {
        var lstNotInvs = [];
        var lstFinInvs = [];
        $.each($scope.CompleteInvDetails, function (index, item) {
            if (!item.IsInvoiceComplete) {
                if (item.IsNOTInvoice)
                    lstNotInvs.push(item.InvoiceId)
                if (item.IsFINInvoice)
                    lstFinInvs.push(item.InvoiceId)
            }
        });
        localStorageService.add("NOTInv", lstNotInvs.join(","));
        localStorageService.add("FINInv", lstFinInvs.join(","));
        if (($scope.HasNot || $scope.HasFin) && (!$scope.ForQAreviewCompletion)) {
            var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/CompleteMsgBox.html?POPUP=true";
            commonLssService.showInModalWindow($("#dlgMsgBox"), $scope.dlgMsgBox, $scope.Labels.LegalSolutionSuite, _url, $(window).width() - 800 + "px", "300px", null, $scope.MoveAllInvoices);
        }
        else {
            $scope.MoveAllInvoices();
        }
    }

    $scope.MoveAllInvoices = function () {
        if (localStorageService.get("ProcessNOT") === "Y")
            $scope.ProcessNotification = true;
        else
            $scope.ProcessNotification = false;

        if (localStorageService.get("ProcessFIN") === "Y")
            $scope.ProcessFinalization = true;
        else
            $scope.ProcessFinalization = false;

        //if ($("#dlgMsgBox") !== undefined && $("#dlgMsgBox").data("kendoWindow")) {
        //    var dialog = $("#dlgMsgBox").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dlgMsgBox'></div>").insertAfter("#dialogContainer");
        //}

        if ($scope.ForQAreviewCompletion) $scope.ProcessFinalization = true;

        if (!$scope.ProcessNotification && !$scope.ProcessFinalization)
            return;
        else {
            if ($scope.QAReqId == "Y") {
                if ($scope.ProcessFinalization) {
                    if ($scope.ForQAreviewCompletion) {
                        if ($scope.SendEmailQAReview == 'Y') {
                            $scope.ShowNotificationMail();
                        } else {
                            if ($scope.SendBatchEmail == 'Y') {
                                SendBatchMail();
                            }
                            MoveAllInvoicesToNextPhase();
                        }
                        return;
                    }
                }
            }
            MoveAllInvoicesToNextPhase();
            $scope.ProcessNotification = false;
            $scope.ProcessFinalization = false;

            return;

        }
        setInvMilestoneForNotInv();
    }

    function SendBatchMail() {
        var assignedEmployeeId = localStorageService.get("QAReviewEmployeeId");

        if (!assignedEmployeeId)
            assignedEmployeeId = 0;

        $.ajax({
            url: BatchApprovalInsertEmailDataAPI,
            data: {
                invoiceId: $scope.CompleteInvDetails[0].InvoiceId,
                employeeId: assignedEmployeeId,
                approverType: "Approver",
                milestone: "COM",
                userId: localStorageService.get("userProfileData").EmployeeId
            },
            dataType: "json",
            success: function (result) {
            },
            error: function (result) {
            }
        });
    }

    $scope.ShowNotificationMail = function () {
        let matterId, claimNo, firmName = '';

        if (SelectedMatterIDS.length > 0) {
            matterId = SelectedMatterIDS[0].MatterID;
            claimNo = SelectedMatterIDS[0].ClaimNo;
            firmName = SelectedMatterIDS[0].firmName;
        }
        let params = {
            "contentcode": 2,
            'invoiceId': $scope.CompleteInvDetails[0].InvoiceId,
            'matterId': matterId,
            'claimNo': claimNo,
            'firmName': firmName
        };
        commonLssService.setPopupParameters(params);
        let _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/QAReviewNotificationMail.htm?POPUP=true";
        commonLssService.showInModalWindow($("#dialogQAReviewNotification"), $scope.dialogQAReviewNotification, "QA Review Notification", _url, $(window).width() - 430 + "px", $(window).height() - 40 + "px", null, $scope.QAReviewDialogClose);
    };

    $scope.QAReviewDialogClose = function () {
        if ($scope.SendBatchEmail == 'Y') {
            SendBatchMail();
        }

        if (localStorageService.get("QAReviewMailSent") == "OK") {
            localStorageService.remove('QAReviewMailSent');
            MoveAllInvoicesToNextPhase();
            $scope.ProcessNotification = false;
            $scope.ProcessFinalization = false;
        }
    };

    function MoveAllInvoicesToNextPhase() {
        var len = 0;
        var oldcomplete = false;
        len = $scope.CompleteInvDetails.length;

        getCurrMilestoneAndExpRsrvXML(isNaN($scope.SelectedInvoiceId) == true ? $scope.CompleteInvDetails[0].InvoiceId : $scope.SelectedInvoiceId);

        $.each($scope.CompleteInvDetails, function (index, item) {

            if ($scope.CompleteInvDetails[len - 2].InvoiceId === "IDComp" && $scope.CompleteInvDetails[len - 2].InvoiceId === $scope.SelectedInvoiceId)
                oldcomplete = true;
            if ($scope.CompleteInvDetails[len - 1].InvoiceId === $scope.SelectedInvoiceId || oldcomplete) {
                if (item.IsInvoiceComplete)
                    return true;
                if (item.InvoiceId !== "IDComp" && item.InvoiceId !== "IDCompQA") {
                    if (item.IsNOTInvoice) {
                        if ($scope.ProcessNotification) {
                            if (checkAgainstExpResrvBeforeComplete(item)) {
                                item.IsNOTInvoice = false;
                                item.IsInvoiceComplete = true;
                                $("#" + item.InvoiceId).attr("disabled", true);
                                $("#lbl" + item.InvoiceId).addClass("lbl_disabled");
                                $("#NOT" + item.InvoiceId).removeClass("ng-hide");
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }

                            }
                            return true;
                        }
                        else
                            return true;
                    }
                    if (item.IsFINInvoice) {
                        if ($scope.ProcessFinalization) {
                            if (checkAgainstExpResrvBeforeComplete(item)) {
                                item.IsFINInvoice = false;
                                item.IsInvoiceComplete = true;
                                $("#" + item.InvoiceId).attr("disabled", true);
                                $("#lbl" + item.InvoiceId).addClass("lbl_disabled");
                                $("#FIN" + item.InvoiceId).removeClass("ng-hide");
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }

                            }
                            return true;
                        }
                        else
                            return true;
                    }

                    checkAgainstExpResrvBeforeComplete(item)
                }
                else
                    return true;
            }
            else {
                if ($scope.SelectedInvoiceId !== "IDComp" && $scope.SelectedInvoiceId !== "IDCompQA" && item.Destination !== "Notification" && item.Destination !== "Finalization")
                    checkAgainstExpResrvBeforeComplete(item);
                else
                    return true;
            }

        });

        if ($scope.SelectedDestination !== "Analysis") {
            if ($scope.NextMileStoneComponent === "FIN")
                ProcessInvoiceFinalizationLetter($scope.SelectedInvoiceId);
            else if ($scope.NextMileStoneComponent === "RCO") {
                BuildReconsiderationLetter($scope.SelectedInvoiceId);
            }
        }
        else
            ReturnToInvoices();
    }

    function ReturnToInvoices() {
        $scope.ReturnToHomePage = true;
        if ($scope.Component !== "IRE") {
            $.each($scope.CompleteInvDetails, function (index, item) {
                if (item.InvoiceId !== "IDComp" && item.InvoiceId !== "IDCompQA") {
                    if (!item.IsInvoiceComplete) {
                        $scope.ReturnToHomePage = false;
                    }
                }
            });
        } else if (localStorageService.get("EmailStatus") !== "Sent") {
            $scope.ReturnToHomePage = false;
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        if ($scope.ReturnToHomePage) {
            localStorageService.add("InvoicePhaseHomeGridPageProceed", "true");
            window.location.href = returnFullUrl('/Invoice/InvoicePhasesHome');
        }
    }

    function setInvMilestoneForNotInv() {
        if ($scope.SelectedDestination !== "Analysis") {
            switch ($scope.NextMileStoneComponent) {
                case "FIN":

                    getCurrMilestoneAndExpRsrvXML($scope.SelectedInvoiceId);

                    $.each($scope.CompleteInvDetails, function (index, item) {
                        if (item.InvoiceId == $scope.SelectedInvoiceId)
                            $scope.SelectedInvoiceData = item;
                    });
                    $scope.CompleteInvoice = false
                    checkAgainstExpResrvBeforeComplete($scope.SelectedInvoiceData);
                    //ProcessInvoiceFinalizationLetter($scope.SelectedInvoiceId);
                    break
                case "NOT":
                    ProcessInvoiceNotificationLetter($scope.SelectedInvoiceId);
                    break
                case "RCO":
                    ProcessInvoiceReconsiderationLetter($scope.SelectedInvoiceId)
                    break;
            }
        }
    }

    function UpdateCompleteStatus(fxnVal) {
        var SelectedIndex;
        var tArr = [];
        var c = 0;
        angular.forEach($scope.CompleteInvDetails, function (val, key) {
            if (!isNaN(parseInt(val.InvoiceId))) {
                c++;
            };
        });

        $.each($scope.CompleteInvDetails, function (index, item) {
            if (item.InvoiceId !== "IDComp" && item.InvoiceId !== "IDCompQA") {
                if (item.InvoiceId === $scope.SelectedInvoiceId) {
                    item.IsInvoiceComplete = true;
                    SelectedIndex = index;
                    if (c > 1 && fxnVal == "SetNextMilestone" && item.CurrMilestone !== 'IRE') {
                        $("#" + item.InvoiceId).attr("disabled", true);
                        $("#lbl" + item.InvoiceId).addClass("lbl_disabled");
                    }
                    if (item.IsNOTInvoice) {
                        $("#NOT" + item.InvoiceId).removeClass("ng-hide");
                    }
                    if (c > 1 && fxnVal == "SetNextMilestone" && item.IsFINInvoice) {
                        $("#FIN" + item.InvoiceId).removeClass("ng-hide");
                    }
                    //$scope.chkInvOptions = $scope.CompleteInvDetails[$scope.CompleteInvDetails.length - 1].InvoiceId;
                }
            }
        });
        if ($scope.$root != null && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        if ($scope.SelectedInvoiceId !== "IDComp" && $scope.SelectedInvoiceId !== "IDCompQA") {
            if (c > 1 && fxnVal == "SetNextMilestone" && SelectedIndex !== $scope.CompleteInvDetails.length - 1)
                $scope.chkInvOptions = $scope.CompleteInvDetails[SelectedIndex + 1].InvoiceId;
            if (!$scope.setFlg)
                ReturnToInvoices();
        }
    }

    function ProcessInvoiceNotificationLetter(InvoiceId) {
        getCurrMilestoneAndExpRsrvXML(InvoiceId);
        DisplayCompletionLetter(InvoiceId, "NL", "", $scope.Labels.InvoiceNotificationReportHeader);
    }

    function ProcessInvoiceFinalizationLetter(InvoiceId) {
        var ApprovalProcessInd;
        $.ajax({
            url: GetApprovalProcessIndAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                ApprovalProcessInd = result;
            },
            error: function (result) {
            }
        });


        switch (ApprovalProcessInd) {
            case 0:
                //Display Finalization Letter
                BuildFinalizationLetter(InvoiceId);
                break;
            case 1:
                InsufficientApprovalAuthorityCheck(InvoiceId);
                break;
            case 2:
            case 3:
                CheckInvoiceApproval(InvoiceId, "RECAP");
                break;
            default:
                ReturnToInvoices();

        }

    }

    function ProcessInvoiceReconsiderationLetter(InvoiceId) {
        var ApprovalProcessInd;
        $.ajax({
            url: GetApprovalProcessIndAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                ApprovalProcessInd = result;
            },
            error: function (result) {
            }
        });

        switch (ApprovalProcessInd) {
            case 0:
                BuildReconsiderationLetter(InvoiceId);
                break;
            case 1:
                InsufficientApprovalAuthorityCheck(InvoiceId);
                break;
            case 2:
            case 3:
                CheckInvoiceApproval(InvoiceId, "RECONRECAP");
                break;
            default:
                ReturnToInvoices();

        }

    }

    function CheckInvoiceApproval(InvoiceId, ReportType) {
        var RetApproval;
        var visibleApprovebutton;
        var visisbleRerunbutton;

        $.ajax({
            url: CheckApprovalProcessForInvoiceAPI,
            data: {
                EnvId: profileData.EnvId,
                empId: localStorageService.get("userProfileData").EmployeeId,
                invoiceId: InvoiceId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                RetApproval = result;
            },
            error: function (result) {
                alert(result);
            }
        });

        if (RetApproval.ApprovalStatus === "AUTOAPPROVED") {
            //setCurrentMilestoneAPV -- Needs to done
            setCurrentMilestoneAPV();
            if (ReportType === "RECONRECAP")
                BuildReconsiderationLetter(InvoiceId);
            else
                BuildFinalizationLetter(InvoiceId);
        }
        else {
            if (RetApproval.VisibleApproval == true) {
                bootbox.dialog({
                    closeButton: false,
                    message: RetApproval.ApprovalMessage,
                    //title: $scope.Labels.TitleMSg,
                    title: RetApproval.TitleMessage,
                    buttons: {
                        Approve: {
                            label: "Approve",
                            disable: "true",
                            callback: function () {
                                ApproveAssginedInvoice(InvoiceId);
                                CheckInvoiceApproval(InvoiceId, ReportType);
                            }
                        },
                        Rerun: {
                            label: "Rerun",
                            callback: function () {
                                CheckInvoiceApproval(InvoiceId, ReportType);
                            }
                        },
                        Ok: {
                            label: "Ok",
                            callback: function () {
                            }
                        }

                    }
                });
            }
            else {
                bootbox.dialog({
                    closeButton: false,
                    message: RetApproval.ApprovalMessage,
                    //title: $scope.Labels.TitleMSg,
                    title: RetApproval.TitleMessage,
                    buttons: {
                        Rerun: {
                            label: "Rerun",
                            callback: function () {
                                CheckInvoiceApproval(InvoiceId, ReportType);
                            }
                        },
                        Ok: {
                            label: "Ok",
                            callback: function () {
                                MoveToFinalizeAndReturnHome(InvoiceId);

                            }
                        }
                    }
                });
            }
        }
    }

    function BuildReconsiderationLetter(InvoiceId) {
        $scope.SendMailWithNotesRe = "N";
        if ($scope.SelectedCompletionText === "Complete and Send Email with Notes")
            $scope.SendMailWithNotesRe = "Y";

        $scope.ReportTypeRecap = "RECONRECAP";
        $scope.letterHeaderRE = $scope.Labels.InvoiceReconRecapReportHeader;
        ReturnToRecapFromComplete();
        //DisplayCompletionLetter(InvoiceId, "RECONRECAP", SendMailWithNotes, $scope.Labels.InvoiceReconRecapReportHeader);
    }

    function BuildFinalizationLetter(InvoiceId) {
        $scope.SendMailWithNotesRe = "";
        $scope.ReportTypeRecap = "RECAP";
        $scope.letterHeaderRE = $scope.Labels.InvoiceRecapReportHeader;
        ReturnToRecapFromComplete();
        //if ($scope.HasFin==true)
        //    DisplayCompletionLetter(InvoiceId, "RECAP", "", $scope.Labels.InvoiceRecapReportHeader);
    }

    function getCurrMilestoneAndExpRsrvXML(InvoiceId) {
        //Fetching Current Milestone in $scope.GetCurrentMilestone variable
        $scope.chkExpResrv = false;
        if ($scope.CurrentMilestone == "BEG" || $scope.CurrentMilestone == "RVW" || $scope.CurrentMilestone == "ANF") {
            $scope.chkExpResrv = true;
            $.ajax({
                url: getExpenseReserveDx,               
                data: {
                    EnvId: profileData.EnvId,
                    invoiceId: InvoiceId
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    $scope.strExpenseReserveXML = result;        //DataExchange concept not yet implemented.
                    if ($scope.strExpenseReserveXML.split("#")[0] == "ERROR") {

                        bootbox.dialog({
                            closeButton: false,
                            message: $scope.strExpenseReserveXML.split("#")[1],
                            title: $scope.Labels.LegalSolutionSuite,
                            buttons: {
                                Yes: {
                                    label: "OK",
                                    callback: function () {

                                    }
                                }
                            }

                        })
                    }
                    else
                        if ($scope.strExpenseReserveXML.split("#")[0] == "OFF")
                            $scope.chkExpResrv = false;

                },
                error: function (result) {
                    $scope.expenseReserveXML = 'ERROR#Error in Expense Reserves:' + result.responseText;

                    bootbox.dialog({
                        closeButton: false,
                        message: $scope.strExpenseReserveXML.split("#")[1],
                        title: $scope.Labels.LegalSolutionSuite,
                        buttons: {
                            Yes: {
                                label: "OK",
                                callback: function () {

                                }
                            }
                        }

                    });
                }
            });


        }

    }

    function checkAgainstExpResrvBeforeComplete(objInv) {
        if ($scope.chkExpResrv == true && $scope.strExpenseReserveXML.split("#")[0] != "ERROR")  //Related to Dataexchange
        {
            $.ajax({
                url: checkInvoicesAmountsForCompleteAPI,
                data: {
                    envId: profileData.EnvId,
                    invoiceId: objInv.InvoiceId,
                    expenseReserveXML: $scope.strExpenseReserveXML
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    if (result.split("#")[0] == 'ERROR') {
                        bootbox.dialog({
                            closeButton: false,
                            message: "Error in reserve information.Either there are different amounts corresponding to the same reserve type Or one or more transaction types are repeated for multiple reserve types.",
                            title: "Different Reserve Amounts",
                            buttons: {
                                Yes: {
                                    label: "OK",
                                    callback: function () {

                                    }
                                }
                            }

                        });
                        return false;
                    }
                    else {
                        if ($scope.CompleteInvoice) {
                            SetMilestoneForCompletion(objInv.InvoiceId, objInv.CurrMilestone, objInv.NextMilestone);
                        }
                        else {
                            $scope.setFlg = true;
                            SetMilestoneForCompletion(objInv.InvoiceId, objInv.CurrMilestone, objInv.NextMilestone);
                            $scope.setFlg = false;
                            ProcessInvoiceFinalizationLetter($scope.SelectedInvoiceId);
                        }
                        return true;
                    }

                },
                error: function (result) {
                }
            });

        }
        else {
            if ($scope.chkExpResrv == false) {//If Data Exchange indicator is OFF
                if ($scope.CompleteInvoice) {
                    SetMilestoneForCompletion(objInv.InvoiceId, objInv.CurrMilestone, objInv.NextMilestone);
                }
                else {
                    $scope.setFlg = true;
                    SetMilestoneForCompletion(objInv.InvoiceId, objInv.CurrMilestone, objInv.NextMilestone);
                    $scope.setFlg = false;
                    ProcessInvoiceFinalizationLetter($scope.SelectedInvoiceId);
                }
                return true;
            }
            else
                return false;

        }
    }

    function ApproveAssginedInvoice(InvoiceId) {
        $.ajax({
            url: ApproveAssignedInvoiceAPI,
            data: {
                EnvId: profileData.EnvId,
                empId: localStorageService.get("userProfileData").EmployeeId,
                invoiceId: InvoiceId
            },
            dataType: "json",
            async: false,
            success: function (result) {
            },
            error: function (result) {
            }
        });

    }

    function InsufficientApprovalAuthorityCheck(InvoiceId) {
        var IsApprovedAuthority;
        var emailInd;
        var ReturnValue = true;
        $.ajax({
            url: GetApprovalAmountInfoAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                empId: localStorageService.get("userProfileData").EmployeeId,
                invoiceId: InvoiceId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                IsApprovedAuthority = result.split("~")[0];
                emailInd = result.split("~")[1];
            },
            error: function (result) {
            }
        });

        switch (IsApprovedAuthority) {

            case "0":
                if (emailInd == "Y") {
                    $.each(SelectedMatterIDS, function (index, itemval) {
                        if (itemval.Invoiceid == InvoiceId)
                            SelectedMatterID = itemval.MatterID;
                    });
                    $.ajax({
                        url: GetClaimSupManagerEmailAddAPI,
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            matterId: SelectedMatterID
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            localStorageService.add("ApprovarToAddress", result);
                        },
                        error: function (result) {
                        }
                    });

                    //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/ShowCompleteApprovalScreen/POPUP";
                    //showInModalWindow($("#dialogApproval"), $scope.Labels.ApprovalRequestPopUpHeader, _url, $(window).width() - 620 + "px", $(window).height() - 125 + "px", null, $scope.oncloseApprovalScreen);
                    var params = {
                        "InvoiceID": $scope.SelectedInvoiceId, "ClaimNo": '', 'MatterName': ''
                    };
                    commonLssService.setPopupParameters(params);
                    var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/CompleteApproval.html?POPUP=true";
                    commonLssService.showInModalWindow($("#dialog"), $scope.dialog, $scope.Labels.ApprovalRequestPopUpHeader, _url, $(window).width() - 620 + "px", $(window).height() - 125 + "px", null, $scope.oncloseApprovalScreen);

                    OnReturnTrueInsufficientApproval(InvoiceId);
                }
                else {
                    bootbox.dialog({
                        closeButton: false,
                        message: $scope.Labels.InsufficientApproveMsg + InvoiceId,
                        title: $scope.Labels.InsufficientApproveTitleMsg,
                        buttons: {
                            Ok: {
                                label: "Ok",
                                callback: function () {
                                    MoveToFinalizeAndReturnHome(InvoiceId);
                                }
                            }
                        }
                    });
                }
                break;

            case "1":
                ReturnValue = false;
                OnReturnFalseInsufficientApproval(InvoiceId);
                break;

            case "2":
                bootbox.dialog({
                    closeButton: false,
                    message: $scope.Labels.SendSufficientAuthorityMsg + InvoiceId,
                    title: $scope.Labels.InsufficientApproveTitleMsg,
                    buttons: {
                        Ok: {
                            label: "Ok",
                            callback: function () {
                                //OnReturnFalseInsufficientApproval(InvoiceId);
                                MoveToFinalizeAndReturnHome(InvoiceId);
                            }
                        }

                    }
                });
                break;
        }
    }

    function OnReturnFalseInsufficientApproval(InvoiceId) {
        if ($scope.NextMileStoneComponent === "FIN")
            BuildFinalizationLetter(InvoiceId);
        else if ($scope.NextMileStoneComponent === "RCO")
            BuildReconsiderationLetter(InvoiceId);
    }

    function OnReturnTrueInsufficientApproval(InvoiceId) {
        if ($scope.NextMileStoneComponent === "FIN")
            SetMilestoneForCompletion($scope.SelectedInvoiceId, $scope.CurrentMilestone);
    }

    function MoveToFinalizeAndReturnHome(InvoiceId) {
        if ($scope.NextMileStoneComponent === "FIN")
            SetMilestoneForCompletion($scope.SelectedInvoiceId, $scope.CurrentMilestone, $scope.SelectedNextMilestone);
    }

    $scope.oncloseApprovalScreen = function () {
        if ($scope.NextMileStoneComponent === "FIN")
            SetMilestoneForCompletion($scope.SelectedInvoiceId, $scope.CurrentMilestone, $scope.SelectedNextMilestone);
        //if (typeof ($scope.windowApproval) != 'undefined')
        //    $scope.windowApproval.destroy();

        //if ($("#dialogApproval") !== undefined && $("#dialogApproval").data("kendoWindow")) {
        //    var dialog = $("#dialogApproval").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialogApproval'></div>").insertAfter("#dialogContainer");
        //}

    }

    function SetMilestoneForCompletion(InvoiceId, CurrentMilestone, NxtMilestone) {
        $.ajax({
            url: CompleteAndSetMilestoneAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                empId: localStorageService.get("userProfileData").EmployeeId,
                invoiceId: InvoiceId,
                currentMilestone: CurrentMilestone,
                NxtMilestone: NxtMilestone
            },
            dataType: "json",
            async: false,
            success: function (result) {
                // Redirect to invoice home page.
                if (localStorageService.get("EmailStatus") === "Sent") {
                    UpdateCompleteStatus("SetNextMilestone");
                }
                else { UpdateCompleteStatus(); }
            },
            error: function (result) {
            }
        });

    }

    function DisplayCompletionLetter(invoiceId, LetterType, RCONoteRequired, Title) {
        var params = {
            "param1": 0, "param2": $scope.PopupIndicator, "param3": "0", "InvoiceId": invoiceId, "ReportType": LetterType, "NotesRequired": RCONoteRequired
        };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesHome/InvoiceLetterForCompletion.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, Title, _url, $(window).width() - 520 + "px", $(window).height() - 75 + "px", null, $scope.OnLetterPopClose);
    }

    $scope.OnLetterPopClose = function () {
        var Message;
        if ($scope.NextMileStoneComponent === "FIN") {
            UpdationForFinalizatonLetter();
        }
        else if ($scope.NextMileStoneComponent === "RCO") {
            UpdationForReconisderationLetter();
        }
        else if ($scope.NextMileStoneComponent === "NOT") {
            UpdationNotificationLetter();
        }
        localStorageService.add("EmailStatus", null);
        if (typeof ($scope.dialogDiscount) !== undefined)
            $("#dialogDiscount").data("kendoWindow").close();
            
        //if ($("#dialog") !== undefined && $("#dialog").data("kendoWindow")) {
        //    var dialog = $("#dialog").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialog'></div>").insertAfter("#dialogContainer");
        //}
    };

    function UpdationForFinalizatonLetter() {
        var Message = $scope.Labels.SendInvToFinWithoutRecap;
        var isCancelEvent = localStorageService.get("cancelClicked");
        if (isCancelEvent != "Y") {
            if (localStorageService.get("EmailStatus") === "Sent") {
                SetNextMilestone();
            }
            else {
                bootbox.dialog({
                    closeButton: false,
                    message: Message,
                    title: $scope.Labels.LegalSolutionSuite,
                    buttons: {
                        Yes: {
                            label: $scope.Labels.lblYes,
                            callback: function () {
                                SetMilestoneForCompletion($scope.SelectedInvoiceId, $scope.CurrentMilestone, $scope.SelectedNextMilestone);
                            }
                        },
                        No: {
                            label: $scope.Labels.lblNo,
                            callback: function () {
                                StopInvoiceMoveAction(localStorageService.get("userProfileData").EmployeeId);
                            }
                        }

                    }
                });
            }
        }
        else {
            StopInvoiceMoveAction();
        }
    }

    function StopInvoiceMoveAction(lockid) {
        $.each($scope.CompleteInvDetails, function (index, item) {
            if ($scope.SelectedInvoiceId === item.InvoiceId) {
                item.IsInvoiceComplete = false;
                if (item.CurrMilestone !== "FIN" && item.InvoiceId !== "IDComp" && item.InvoiceId !== "IDCompQA") {
                    switch (item.CurrMilestone) {
                        case "BEG":
                        case "ANF":
                        case "AWV":
                        case "AFR":
                        case "RVS":
                        case "RVE":
                        case "RVD":
                        case "IRE":
                        case "RVW":
                            if (item.CurrMilestone == "ANF")
                                item.CurrMilestone = "CNL"
                            UpdateTheCurrentInvoiceMilestone(item.InvoiceId, item.CurrMilestone, lockid);
                            break;
                            break;
                        default:
                            bootbox.alert({
                                message: $scope.Labels.ReleaseProcessingMilestone + item.CurrMilestone, title: $scope.Labels.LegalSolutionSuite
                            });
                    }
                }
            }
        });
    }

    function UpdateTheCurrentInvoiceMilestone(InvoiceId, CurrMilestone, LockId) {
        if (LockId == "" || LockId == null || LockId == "undefined") {
            LockId = 0;
        }
        $.ajax({
            url: SetCurrentMilestoneAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: InvoiceId,
                milestone: CurrMilestone,
                empId: localStorageService.get("userProfileData").EmployeeId,
                iLockId: LockId
            },
            dataType: "json",
            async: false,
            success: function (result) {
            },
            error: function (result) {
            }
        });
    }

    function UpdationForReconisderationLetter() {
        if (localStorageService.get("EmailStatus") === "Sent") {
            SetMilestoneForCompletion($scope.SelectedInvoiceId, $scope.CurrentMilestone, $scope.SelectedNextMilestone);
        }
        else {
            UpdateCompleteStatus();
        }
    }

    function UpdationNotificationLetter() {
        var Message = $scope.Labels.SendInvToNotWithoutRecap;

        if (localStorageService.get("EmailStatus") === "Sent") {
            SetMilestoneForCompletion($scope.SelectedInvoiceId, $scope.CurrentMilestone, $scope.SelectedNextMilestone);
        }
        else {
            bootbox.dialog({
                closeButton: false,
                message: Message,
                title: $scope.Labels.LegalSolutionSuite,
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            SetMilestoneForCompletion($scope.SelectedInvoiceId, $scope.CurrentMilestone, $scope.SelectedNextMilestone);
                        }
                    },
                    No: {
                        label: "No",
                        callback: function () {
                            //no code in base
                        }
                    }

                }
            });

        }


    }

    function SetNextMilestone() {
        $.ajax({
            url: SetNextMilestoneAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: $scope.SelectedInvoiceId,
                milestone: "FIN",
                empId: localStorageService.get("userProfileData").EmployeeId,
                assignedEmpId: localStorageService.get("userProfileData").EmployeeId

            },
            dataType: "json",
            async: false,
            success: function (result) {
                UpdateCompleteStatus("SetNextMilestone");
            },
            error: function (result) {
            }
        });
    }

    function ReturnToRecapFromComplete() {
        var ChkDiscount;
        $.ajax({
            url: CheckforPromptPayDiscountAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: $scope.SelectedInvoiceId

            },
            dataType: "json",
            async: false,
            success: function (result) {
                ChkDiscount = result;
            },
            error: function (result) {
            }
        });
        if (ChkDiscount > 0) {
            var Part1 = $scope.Labels.DiscountEligibleMsgPart1;
            var Part2 = $scope.Labels.DiscountEligibleMsgPart2;
            var Message = Part1 + " " + ChkDiscount * 100 + "%. " + Part2;
            var ApplyDiscount = "Yes";
            var showPrompts;
            $.ajax({
                url: GetDoNotShowMessageAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    empId: localStorageService.get("userProfileData").EmployeeId,
                    Phase: "recon"
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    showPrompts = result;
                },
                error: function (result) {
                }
            });
            localStorageService.add("ApplyDiscountAndShowMessage", "N");
            if (showPrompts == "Y") {
                localStorageService.add("InvoiceDiscoutValue", ChkDiscount);
                localStorageService.add("inv_PromptPayPhase", "recon");
                //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/ShowInvoiceDiscountPrompt/POPUP";
                //showInModalWindow($("#dialogApproval"), $scope.Labels.Question, _url, $(window).width() - 950 + "px", $(window).height() - 550 + "px", null, $scope.DiscountPromptClose);

                var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/InvoiceDiscountPrompt.html?popup=true";
                commonLssService.showInModalWindow($("#dialogDiscount"), $scope.dialogDiscount, $scope.Labels.Question, _url, $(window).width() - 950 + "px", $(window).height() - 470 + "px", null, $scope.UpdateInvoiceDiscountPCT);

            }
            else {
                $scope.UpdateInvoiceDiscountPCT();
                DisplayCompletionLetter($scope.SelectedInvoiceId, $scope.ReportTypeRecap, $scope.SendMailWithNotesRe, $scope.letterHeaderRE);
                $scope.SendMailWithNotesRe = "";
                $scope.ReportTypeRecap = "";
            }
        }
        else {
            DisplayCompletionLetter($scope.SelectedInvoiceId, $scope.ReportTypeRecap, $scope.SendMailWithNotesRe, $scope.letterHeaderRE);
            $scope.SendMailWithNotesRe = "";
            $scope.ReportTypeRecap = "";
        }

    }

    $scope.UpdateInvoiceDiscountPCT = function (e) {
        $.ajax({
            url: UpdateInvoiceDiscountPCTAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: $scope.SelectedInvoiceId,
                cleardisc: localStorageService.get("ApplyDiscountAndShowMessage")

            },
            dataType: "json",
            async: false,
            success: function (result) {
                showPrompts = result;
                DisplayCompletionLetter($scope.SelectedInvoiceId, $scope.ReportTypeRecap, $scope.SendMailWithNotesRe, $scope.letterHeaderRE);
                e.preventDefault();
                $scope.SendMailWithNotesRe = "";
                $scope.ReportTypeRecap = "";
            },
            error: function (result) {
            }
        });
        localStorageService.add("InvoiceDiscoutValue", null);
        localStorageService.add("ApplyDiscountAndShowMessage", null);
        localStorageService.add("inv_PromptPayPhase", null);

        //if ($("#dialogApproval") !== undefined && $("#dialogApproval").data("kendoWindow")) {
        //    var dialog = $("#dialogApproval").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialogApproval'></div>").insertAfter("#dialogContainer");
        //}
    }

    function setCurrentMilestoneAPV() {
        $.ajax({
            url: SetCurrentMilestoneAPVAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                invoiceId: $scope.SelectedInvoiceId

            },
            dataType: "json",
            async: false,
            success: function (result) {
                showPrompts = result;
            },
            error: function (result) {
            }
        });
    }
}]);